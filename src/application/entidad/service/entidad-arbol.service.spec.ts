import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { EntidadArbolService } from './entidad-arbol.service'
import { EntidadRepository, CierreRepository } from '../repository'
import { ArbolEntidad } from '../util/arbol-entidad'
import { Messages } from '../../../common/constants/response-messages'
import { PROFUNDIDAD_UNIDAD_CERTIFICADORA } from '@/common/constants'

const mockEntidad = (id = 'ent1') => ({
  id,
  nombre: `Entidad ${id}`,
  sigla: `SIG-${id}`,
  estado: 'ACTIVO',
  idEntidadGobBo: `GOB-${id}`,
})

const entidadRepositoryMock = {
  obtenerEntidadesPorIdRaiz: jest.fn(),
  buscarPorId: jest.fn(),
}

const cierreRepositoryMock = {
  obtenerEntidadRaiz: jest.fn(),
  obtenerEntidadPadre: jest.fn(),
  obtenerNodoPadre: jest.fn(),
  obtenerCierrePorIdEntidad: jest.fn(),
  obtenerDescendientes: jest.fn(),
}

jest.mock('../util/arbol-entidad', () => {
  return {
    ArbolEntidad: jest.fn().mockImplementation(() => ({
      obtenerRamaComoObjetos: jest.fn(() => [mockEntidad('ent-hijo')]),
      obtenerOrganigrama: jest.fn(),
    })),
  }
})

jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('EntidadArbolService', () => {
  let service: EntidadArbolService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntidadArbolService,
        { provide: EntidadRepository, useValue: entidadRepositoryMock },
        { provide: CierreRepository, useValue: cierreRepositoryMock },
      ],
    }).compile()

    service = module.get<EntidadArbolService>(EntidadArbolService)

    jest.clearAllMocks()
  })

  describe('obtenerEntidadRaiz', () => {
    it('devuelve entidad raíz', async () => {
      cierreRepositoryMock.obtenerEntidadRaiz.mockResolvedValue(
        mockEntidad('ent1')
      )
      const result = await service.obtenerEntidadRaiz('ent1')
      expect(result).toEqual(mockEntidad('ent1'))
    })

    it('lanza NotFoundException si no existe', async () => {
      cierreRepositoryMock.obtenerEntidadRaiz.mockResolvedValue(null)
      await expect(service.obtenerEntidadRaiz('ent1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_ENTITY)
      )
    })
  })

  describe('obtenerEntidadesPorIdRaiz', () => {
    it('devuelve lista de entidades', async () => {
      entidadRepositoryMock.obtenerEntidadesPorIdRaiz.mockResolvedValue([
        mockEntidad('ent1'),
      ])
      const result = await service.obtenerEntidadesPorIdRaiz('ent1')
      expect(result).toEqual([mockEntidad('ent1')])
    })
  })

  describe('obtenerArbol', () => {
    it('construye un ArbolEntidad', async () => {
      cierreRepositoryMock.obtenerEntidadRaiz.mockResolvedValue(
        mockEntidad('ent1')
      )
      entidadRepositoryMock.obtenerEntidadesPorIdRaiz.mockResolvedValue([
        mockEntidad('ent1'),
      ])
      const result = await service.obtenerArbol('ent1')
      expect(result).toBeInstanceOf(Object)
      expect(ArbolEntidad).toHaveBeenCalled()
    })
  })

  describe('obtenerEntidadesHijas', () => {
    it('devuelve rama como objetos', async () => {
      entidadRepositoryMock.obtenerEntidadesPorIdRaiz.mockResolvedValue([
        mockEntidad('ent1'),
      ])
      const result = await service.obtenerEntidadesHijas('ent1')
      expect(result).toEqual([mockEntidad('ent-hijo')])
    })
  })

  describe('obtenerDependientesDirectos', () => {
    it('devuelve descendientes', async () => {
      cierreRepositoryMock.obtenerDescendientes.mockResolvedValue([
        { idDescendiente: 'ent2' },
      ])
      const result = await service.obtenerDependientesDirectos('ent1')
      expect(result).toEqual([{ idDescendiente: 'ent2' }])
    })
  })

  describe('esEntidadHijoDirecto', () => {
    it('true si el hijo existe', async () => {
      cierreRepositoryMock.obtenerDescendientes.mockResolvedValue([
        { idDescendiente: 'ent2' },
      ])
      const result = await service.esEntidadHijoDirecto('ent1', 'ent2')
      expect(result).toBe(true)
    })

    it('false si no existe', async () => {
      cierreRepositoryMock.obtenerDescendientes.mockResolvedValue([])
      const result = await service.esEntidadHijoDirecto('ent1', 'ent2')
      expect(result).toBe(false)
    })
  })

  describe('esEntidadHijo', () => {
    it('true si está en el árbol', async () => {
      cierreRepositoryMock.obtenerEntidadRaiz.mockResolvedValue(
        mockEntidad('ent1')
      )
      entidadRepositoryMock.obtenerEntidadesPorIdRaiz.mockResolvedValue([
        mockEntidad('ent1'),
      ])
      const result = await service.esEntidadHijo('ent1', 'ent-hijo')
      expect(result).toBe(true)
    })
  })

  describe('obtenerEntidadPadre', () => {
    it('devuelve entidad padre', async () => {
      cierreRepositoryMock.obtenerEntidadPadre.mockResolvedValue(
        mockEntidad('padre')
      )
      const result = await service.obtenerEntidadPadre('hijo')
      expect(result).toEqual(mockEntidad('padre'))
    })

    it('lanza NotFoundException si no existe', async () => {
      cierreRepositoryMock.obtenerEntidadPadre.mockResolvedValue(null)
      await expect(service.obtenerEntidadPadre('hijo')).rejects.toThrow(
        new NotFoundException(Messages.ENTITY_SUPERIOR_INACTIVE)
      )
    })
  })

  describe('obtenerArbolEntidad', () => {
    it('devuelve entidad padre', async () => {
      entidadRepositoryMock.buscarPorId.mockResolvedValue(mockEntidad('ent1'))
      cierreRepositoryMock.obtenerNodoPadre.mockResolvedValue(
        mockEntidad('padre')
      )
      const result = await service.obtenerArbolEntidad('ent1')
      expect(result).toEqual(mockEntidad('padre'))
    })

    it('lanza NotFoundException si entidad no existe', async () => {
      entidadRepositoryMock.buscarPorId.mockResolvedValue(null)
      await expect(service.obtenerArbolEntidad('ent1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_ENTITY)
      )
    })

    it('lanza NotFoundException si no hay nodo padre', async () => {
      entidadRepositoryMock.buscarPorId.mockResolvedValue(mockEntidad('ent1'))
      cierreRepositoryMock.obtenerNodoPadre.mockResolvedValue(null)
      await expect(service.obtenerArbolEntidad('ent1')).rejects.toThrow(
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

    it('lanza NotFoundException si no existe cierre', async () => {
      cierreRepositoryMock.obtenerCierrePorIdEntidad.mockResolvedValue(null)
      await expect(service.esUnidadCertificadora('ent1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_ENTITY)
      )
    })
  })
})
