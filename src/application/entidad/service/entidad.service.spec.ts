import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { EntidadService } from './entidad.service'
import {
  EntidadRepository,
  CatalogoEntidadRepository,
  CierreRepository,
} from '../repository'
import { EntidadArbolService } from './entidad-arbol.service'
import { PeticionService } from './peticion.service'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { ArchivoService } from './archivo.service'
import { ConfigService } from '@nestjs/config'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { Messages } from '../../../common/constants/response-messages'
import { PROFUNDIDAD_UNIDAD_CERTIFICADORA } from '@/common/constants'

jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

const mockEntidad = (id = 'ent1') => ({
  id,
  nombre: `Entidad ${id}`,
  sigla: `SIG-${id}`,
  estado: 'ACTIVO',
  idEntidadGobBo: `GOB-${id}`,
  cierresDescendientes: [{ profundidad: 0 }],
})

const entidadRepositoryMock = {
  buscarPorSigla: jest.fn(),
  buscarPorId: jest.fn(),
  crear: jest.fn(),
  actualizar: jest.fn(),
  actualizarMultiple: jest.fn(),
  obtenerEntidadesRaices: jest.fn(),
  listar: jest.fn(),
  listarTodos: jest.fn(),
  obtenerUnidad: jest.fn(),
  obtenerEntidadesPorId: jest.fn(),
  obtenerTodasEntidadesRaices: jest.fn(),
  obtenerUnidadesPorEntidad: jest.fn(),
}

const catalogoEntidadRepositoryMock = {
  buscarPorSigla: jest.fn(),
}

const cierreRepositoryMock = {
  obtenerEntidadRaiz: jest.fn(),
  obtenerProfundidad: jest.fn(),
  crear: jest.fn(),
  obtenerNodoPadre: jest.fn(),
  obtenerCierrePorIdEntidad: jest.fn(),
}

const entidadArbolServiceMock = {
  obtenerArbol: jest.fn(),
  obtenerEntidadesHijas: jest.fn(),
  obtenerEntidadPadre: jest.fn(),
  obtenerArbolEntidad: jest.fn(),
  esEntidadHijo: jest.fn(),
  esEntidadHijoDirecto: jest.fn(),
  obtenerEntidadRaiz: jest.fn(),
}

const peticionServiceMock = {
  crearServicioSegip: jest.fn(),
}

const usuarioServiceMock = {
  obtenerEntidadPorUsuarioRol: jest.fn(),
  obtenerUsuariosPorEntidad: jest.fn(),
  obtenerUsuariosPorEntidades: jest.fn(),
  actualizarMultiple: jest.fn(),
}

const archivoServiceMock = {
  guardar: jest.fn(),
  obtenerLogoYMarcaPorEntidad: jest.fn(),
  modificar: jest.fn(),
  obtener: jest.fn(),
}

const configServiceMock = {
  get: jest.fn().mockReturnValue(5),
}

const grupoServiceMock = {
  crearGrupoSolicitante: jest.fn(),
}

describe('EntidadService', () => {
  let service: EntidadService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntidadService,
        { provide: EntidadRepository, useValue: entidadRepositoryMock },
        {
          provide: CatalogoEntidadRepository,
          useValue: catalogoEntidadRepositoryMock,
        },
        { provide: CierreRepository, useValue: cierreRepositoryMock },
        { provide: EntidadArbolService, useValue: entidadArbolServiceMock },
        { provide: PeticionService, useValue: peticionServiceMock },
        { provide: UsuarioService, useValue: usuarioServiceMock },
        { provide: ArchivoService, useValue: archivoServiceMock },
        { provide: ConfigService, useValue: configServiceMock },
        { provide: GrupoService, useValue: grupoServiceMock },
      ],
    }).compile()

    service = module.get<EntidadService>(EntidadService)

    jest.clearAllMocks()
  })

  describe('existeSigla', () => {
    it('lanza NotFoundException si ya existe', async () => {
      entidadRepositoryMock.buscarPorSigla.mockResolvedValue(
        mockEntidad('ent1')
      )
      catalogoEntidadRepositoryMock.buscarPorSigla.mockResolvedValue(null)

      await expect(service.existeSigla('SIG-1')).rejects.toThrow(
        NotFoundException
      )
    })

    it('no lanza error si no existe', async () => {
      entidadRepositoryMock.buscarPorSigla.mockResolvedValue(null)
      catalogoEntidadRepositoryMock.buscarPorSigla.mockResolvedValue(null)

      await expect(service.existeSigla('SIG-1')).resolves.not.toThrow()
    })
  })

  describe('obtenerEntidad', () => {
    it('devuelve entidad si existe', async () => {
      entidadRepositoryMock.buscarPorId.mockResolvedValue(mockEntidad('ent1'))
      const result = await service.obtenerEntidad('ent1')
      expect(result).toEqual(mockEntidad('ent1'))
    })

    it('lanza NotFoundException si no existe', async () => {
      entidadRepositoryMock.buscarPorId.mockResolvedValue(null)
      await expect(service.obtenerEntidad('entX')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_ENTITY)
      )
    })
  })

  describe('esUnidadCertificadora', () => {
    it('true si es certificadora', async () => {
      cierreRepositoryMock.obtenerCierrePorIdEntidad.mockResolvedValue({
        profundidad: PROFUNDIDAD_UNIDAD_CERTIFICADORA,
      })
      const result = await service.esUnidadCertificadora('ent1')
      expect(result).toBe(true)
    })

    it('lanza NotFoundException si no existe', async () => {
      cierreRepositoryMock.obtenerCierrePorIdEntidad.mockResolvedValue(null)
      await expect(service.esUnidadCertificadora('ent1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_ENTITY)
      )
    })
  })

  describe('listarEntidadRaices', () => {
    it('devuelve resultado de repositorio', async () => {
      entidadRepositoryMock.obtenerTodasEntidadesRaices.mockResolvedValue([
        mockEntidad('ent1'),
      ])
      const result = await service.listarEntidadRaices()
      expect(result).toEqual([mockEntidad('ent1')])
    })
  })
})
