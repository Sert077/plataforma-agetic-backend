import { Test, TestingModule } from '@nestjs/testing'
import { FormularioService } from './formulario.service'
import { FormularioRepository } from '../repository'
import { EntidadService } from './entidad.service'
import { CertificadoEstructuraService } from './certificado-estructura.service'
import { ReporteadorServicePDF } from '@/core/external-services/reporteador/reporteador.service'
import { FormularioVisitor } from './validacion/visitor/formulario.visitor'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { ArchivoService } from './archivo.service'
import {
  NotFoundException,
  ConflictException,
  PreconditionFailedException,
} from '@nestjs/common'
import { Messages } from '../../../common/constants/response-messages'
import {
  EstadoFormulario,
  TipoFormulario,
} from '@/application/entidad/constants'
import { EvaluadorExpresionService } from './evaluador-expresion.service'

jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('FormularioService', () => {
  let service: FormularioService
  let repoMock: any
  let entidadServiceMock: any
  let minioFileServiceMock: any
  let evaluadorExpresionService: any

  const mockFormulario = {
    id: 'form1',
    idEntidad: 'ent1',
    nombre: 'Form1',
    descripcion: 'desc',
    codigo: 'COD1',
    codigoFormulario: 'CF1',
    tipo: TipoFormulario.FORMULARIO,
    cite: 'CITE-1',
    hash: 'hash1',
    versionMayor: 1,
    versionMenor: 0,
    estado: EstadoFormulario.INACTIVO,
    contenedor: { cuerpo: { componentes: [] } },
  }

  beforeEach(async () => {
    repoMock = {
      listar: jest.fn(),
      listaSimple: jest.fn(),
      buscarPorId: jest.fn(),
      buscarPorIdYEntidad: jest.fn(),
      actualizar: jest.fn(),
      crear: jest.fn(),
      buscarPorCite: jest.fn(),
      obtenerUltimaVersion: jest.fn(),
      listarVersionesFormulario: jest.fn(),
    }

    entidadServiceMock = { obtenerArbolEntidad: jest.fn() }
    minioFileServiceMock = {
      obtenerDocumentoDecodificado: jest.fn(),
      guardarDocumentoCodificado: jest.fn(),
      guardarArchivoEncriptado: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FormularioService,
        { provide: FormularioRepository, useValue: repoMock },
        { provide: EntidadService, useValue: entidadServiceMock },
        { provide: CertificadoEstructuraService, useValue: {} },
        {
          provide: ReporteadorServicePDF,
          useValue: { generarPdfEjs: jest.fn() },
        },
        { provide: FormularioVisitor, useValue: {} },
        { provide: FileMinIOService, useValue: minioFileServiceMock },
        { provide: ArchivoService, useValue: {} },
        {
          provide: EvaluadorExpresionService,
          useValue: evaluadorExpresionService,
        },
      ],
    }).compile()

    service = module.get<FormularioService>(FormularioService)
  })

  describe('listaSimple', () => {
    it('devuelve formulario si existe', async () => {
      repoMock.listaSimple.mockResolvedValue(mockFormulario)
      const result = await service.listaSimple('ent1')
      expect(result).toEqual(mockFormulario)
    })

    it('lanza NotFoundException si no existe', async () => {
      repoMock.listaSimple.mockResolvedValue(null)
      await expect(service.listaSimple('ent1')).rejects.toThrow(
        new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
      )
    })
  })

  describe('buscarPorID', () => {
    it('devuelve formulario si existe', async () => {
      repoMock.buscarPorId.mockResolvedValue(mockFormulario)
      const result = await service.buscarPorID('form1')
      expect(result).toEqual(mockFormulario)
    })

    it('lanza NotFoundException si no existe', async () => {
      repoMock.buscarPorId.mockResolvedValue(null)
      await expect(service.buscarPorID('form1')).rejects.toThrow(
        new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
      )
    })
  })

  describe('actualizar', () => {
    it('lanza ConflictException si formulario no está inactivo', async () => {
      repoMock.buscarPorIdYEntidad.mockResolvedValue({
        ...mockFormulario,
        estado: 'PUBLICADO',
      })
      await expect(
        service.actualizar('form1', { nombre: 'Nuevo' }, {
          idEntidad: 'ent1',
          usuarioAuditoria: 'usr',
        } as any)
      ).rejects.toThrow(new ConflictException(Messages.NOT_EDITABLE_DOC))
    })

    it('llama repo.actualizar si está inactivo', async () => {
      repoMock.buscarPorIdYEntidad.mockResolvedValue(mockFormulario)
      repoMock.actualizar.mockResolvedValue({
        ...mockFormulario,
        nombre: 'Nuevo',
      })
      await service.actualizar('form1', { nombre: 'Nuevo' }, {
        idEntidad: 'ent1',
        usuarioAuditoria: 'usr',
      } as any)
      expect(repoMock.actualizar).toHaveBeenCalledWith(
        'form1',
        { nombre: 'Nuevo' },
        'usr',
        undefined
      )
    })
  })

  describe('obtenerPorId', () => {
    it('devuelve contenido con parse de minio', async () => {
      repoMock.buscarPorIdYEntidad = jest.fn().mockResolvedValue(mockFormulario)
      entidadServiceMock.obtenerArbolEntidad.mockResolvedValue({
        idRaiz: 'r1',
        idDescendiente: 'd1',
      })
      minioFileServiceMock.obtenerDocumentoDecodificado.mockResolvedValue(
        JSON.stringify({ repetirEncabezado: true })
      )

      const result = await service.obtenerPorId('ent1', 'form1')
      expect(result).toHaveProperty('contenedor.versionMayor', 1)
      expect(
        minioFileServiceMock.obtenerDocumentoDecodificado
      ).toHaveBeenCalled()
    })
  })

  describe('obtenerUltimaVersion', () => {
    it('devuelve default si no hay formulario', async () => {
      repoMock.obtenerUltimaVersion.mockResolvedValue(null)
      const result = await service.obtenerUltimaVersion('CF1', 'ent1')
      expect(result.ultimaVersion).toBeNull()
    })
  })

  describe('validarQR', () => {
    it('true si encuentra un campo tipo qr', () => {
      expect(service.validarQR({ tipo: 'qr' })).toBe(true)
    })

    it('false si no hay qr', () => {
      expect(service.validarQR({ otro: 'x' })).toBe(false)
    })
  })

  describe('validarCiteUnico', () => {
    it('lanza PreconditionFailedException si existe', async () => {
      repoMock.buscarPorCite.mockResolvedValue(mockFormulario)
      await expect(service.validarCiteUnico('CITE', 'ent1')).rejects.toThrow(
        new PreconditionFailedException(Messages.CODE_VALIDATION)
      )
    })

    it('no lanza si no existe', async () => {
      repoMock.buscarPorCite.mockResolvedValue(null)
      await expect(
        service.validarCiteUnico('CITE', 'ent1')
      ).resolves.not.toThrow()
    })
  })
})
