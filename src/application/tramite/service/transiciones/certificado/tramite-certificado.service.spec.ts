import { Test, TestingModule } from '@nestjs/testing'
import { TramiteCertificadoService } from './tramite-certificado.service'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { UsuarioRolService } from '@/core/authorization/service/usuario-rol.service'
import { TramitePasoOperadorService } from '../../tramite-paso-operador.service'
import { socktService } from '@/core/events/service/socket.service'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { FirmadorService } from '@/core/external-services/firmador/firmador.service'
import { QRService } from '@/core/external-services/qr-documentos-digitales/qr.service'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'
import {
  BadRequestException,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'

describe('TramiteCertificadoService', () => {
  let service: TramiteCertificadoService

  const mockTramiteCertificacionService = {
    obtenerInfoInicial: jest.fn(),
    buscarPorId: jest.fn(),
    actualizar: jest.fn(),
  }
  const mockTramitePasoService = {
    validacionAccesoAInformacion: jest.fn(),
    actualizar: jest.fn(),
  }
  const mockGrupoService = {
    listarGruposPorIdUsuario: jest.fn(),
  }
  const mockUsuarioRolService = {
    obtenerPorIdUsuarioYRol: jest.fn(),
  }
  const mockTramitePasoOperadorService = {
    crear: jest.fn(),
  }
  const mockSocketService = {
    emitir: jest.fn(),
  }
  const mockTramiteArchivoService = {
    obtenerArchivosCertificadoPorIdPaso: jest.fn(),
    guardarDocumentoFirmado: jest.fn(),
    actualizar: jest.fn(),
  }
  const mockUsuarioService = {
    obtenerPorId: jest.fn(),
  }
  const mockFirmadorService = {
    validarFirmaPdf: jest.fn(),
  }
  const mockQRService = {
    confirmacionQR: jest.fn(),
  }
  const mockAsignacionAgenciaService = {
    obtenerAsignaciones: jest.fn(),
    validarAsignacion: jest.fn(),
    desasignar: jest.fn(),
  }

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteCertificadoService,
        {
          provide: TramiteCertificacionService,
          useValue: mockTramiteCertificacionService,
        },
        { provide: TramitePasoService, useValue: mockTramitePasoService },
        { provide: GrupoService, useValue: mockGrupoService },
        { provide: UsuarioRolService, useValue: mockUsuarioRolService },
        {
          provide: TramitePasoOperadorService,
          useValue: mockTramitePasoOperadorService,
        },
        { provide: socktService, useValue: mockSocketService },
        { provide: TramiteArchivoService, useValue: mockTramiteArchivoService },
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: FirmadorService, useValue: mockFirmadorService },
        { provide: QRService, useValue: mockQRService },
        {
          provide: AsignacionAgenciaService,
          useValue: mockAsignacionAgenciaService,
        },
      ],
    }).compile()

    service = module.get<TramiteCertificadoService>(TramiteCertificadoService)
  })

  describe('validarFirmaCertificado', () => {
    it('debería lanzar error si no hay firmas válidas', async () => {
      mockUsuarioService.obtenerPorId.mockResolvedValue({
        persona: {
          nombres: 'Juan',
          primerApellido: 'Perez',
          segundoApellido: '',
          nroDocumento: '123',
        },
      })
      mockFirmadorService.validarFirmaPdf.mockResolvedValue([])

      await expect(
        service.validarFirmaCertificado(
          { buffer: Buffer.from('test') } as any,
          'user1'
        )
      ).rejects.toThrow(BadRequestException)
    })

    it('debería lanzar error si la firma no coincide con el usuario', async () => {
      mockUsuarioService.obtenerPorId.mockResolvedValue({
        persona: {
          nombres: 'Juan',
          primerApellido: 'Perez',
          segundoApellido: '',
          nroDocumento: '123',
        },
      })
      mockFirmadorService.validarFirmaPdf.mockResolvedValue([
        { certificado: { nombreSignatario: 'Otro Usuario', ci: '999' } },
      ])

      await expect(
        service.validarFirmaCertificado(
          { buffer: Buffer.from('test') } as any,
          'user1'
        )
      ).rejects.toThrow(BadRequestException)
    })

    it('debería pasar si la firma es válida y coincide', async () => {
      mockUsuarioService.obtenerPorId.mockResolvedValue({
        persona: {
          nombres: 'Juan',
          primerApellido: 'Perez',
          segundoApellido: '',
          nroDocumento: '123',
        },
      })
      mockFirmadorService.validarFirmaPdf.mockResolvedValue([
        { certificado: { nombreSignatario: 'Juan Perez ', ci: '123' } },
      ])

      await expect(
        service.validarFirmaCertificado(
          { buffer: Buffer.from('test') } as any,
          'user1'
        )
      ).resolves.toBeUndefined()
    })
  })

  describe('firmarCertificado', () => {
    it('debería firmar el certificado correctamente', async () => {
      const session = { usuarioAuditoria: 'user1' }
      const file = { buffer: Buffer.from('test') } as any
      mockUsuarioService.obtenerPorId.mockResolvedValue({
        persona: {
          nombres: 'Juan',
          primerApellido: 'Perez',
          segundoApellido: '',
          nroDocumento: '123',
        },
      })
      mockFirmadorService.validarFirmaPdf.mockResolvedValue([
        { certificado: { nombreSignatario: 'Juan Perez ', ci: '123' } },
      ])
      mockTramiteCertificacionService.obtenerInfoInicial.mockResolvedValue({
        idTramitePasoActual: 'paso1',
        tramite: { entidad: { cierresDescendientes: [{ idRaiz: 'raiz1' }] } },
      })
      mockTramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        tramitePaso: { id: 'paso1' },
      })
      mockTramiteArchivoService.obtenerArchivosCertificadoPorIdPaso.mockResolvedValue(
        {
          id: 'archivo1',
          metadata: { codigoTransaccion: 'qr1' },
        }
      )
      mockTramiteArchivoService.guardarDocumentoFirmado.mockResolvedValue({
        hash: 'hash1',
      })
      mockQRService.confirmacionQR.mockResolvedValue({ finalizado: true })
      mockTramiteArchivoService.actualizar.mockResolvedValue({
        id: 'archivo1',
        firmado: true,
      })

      const result = await service.firmarCertificado(
        'tramite1',
        file,
        session as any
      )
      expect(result).toEqual({ id: 'archivo1', firmado: true })
    })

    it('debería lanzar error si el QR no se confirma', async () => {
      const session = { usuarioAuditoria: 'user1' }
      const file = { buffer: Buffer.from('test') } as any
      mockUsuarioService.obtenerPorId.mockResolvedValue({
        persona: {
          nombres: 'Juan',
          primerApellido: 'Perez',
          segundoApellido: '',
          nroDocumento: '123',
        },
      })
      mockFirmadorService.validarFirmaPdf.mockResolvedValue([
        { certificado: { nombreSignatario: 'Juan Perez ', ci: '123' } },
      ])
      mockTramiteCertificacionService.obtenerInfoInicial.mockResolvedValue({
        idTramitePasoActual: 'paso1',
        tramite: { entidad: { cierresDescendientes: [{ idRaiz: 'raiz1' }] } },
      })
      mockTramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        tramitePaso: { id: 'paso1' },
      })
      mockTramiteArchivoService.obtenerArchivosCertificadoPorIdPaso.mockResolvedValue(
        {
          id: 'archivo1',
          metadata: { codigoTransaccion: 'qr1' },
        }
      )
      mockTramiteArchivoService.guardarDocumentoFirmado.mockResolvedValue({
        hash: 'hash1',
      })
      mockQRService.confirmacionQR.mockResolvedValue({ finalizado: false })

      await expect(
        service.firmarCertificado('tramite1', file, session as any)
      ).rejects.toThrow(PreconditionFailedException)
    })
  })

  describe('reclamarCertificado', () => {
    it('debería reclamar el certificado correctamente', async () => {
      const session = {
        usuarioAuditoria: 'user1',
        idEntidad: 'ent1',
        nombreRol: 'ROL',
      }
      mockTramiteCertificacionService.buscarPorId.mockResolvedValue({
        tramitePasoActual: { id: 'paso1' },
        tramite: { idEntidad: 'ent1' },
      })
      mockAsignacionAgenciaService.obtenerAsignaciones.mockResolvedValue([
        { id: 'ag1', idEntidad: 'ent2' },
      ])
      mockAsignacionAgenciaService.validarAsignacion.mockReturnValue(undefined)
      mockTramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol: { id: 'rol1' },
        tramitePaso: {
          id: 'paso1',
          idGrupo: 'grupo1',
          nodo: { configuracion: {} },
        },
      })
      mockGrupoService.listarGruposPorIdUsuario.mockResolvedValue([
        { id: 'grupo1' },
      ])
      mockTramiteCertificacionService.actualizar.mockResolvedValue({})
      mockAsignacionAgenciaService.desasignar.mockResolvedValue(undefined)
      mockUsuarioRolService.obtenerPorIdUsuarioYRol.mockResolvedValue({})
      mockTramitePasoOperadorService.crear.mockResolvedValue({})
      mockTramitePasoService.actualizar.mockResolvedValue(undefined)

      const result = await service.reclamarCertificado(
        'tramite1',
        session as any
      )
      expect(result).toEqual({ idTramiteCertificacion: 'tramite1' })
      expect(mockSocketService.emitir).toHaveBeenCalled()
    })

    it('debería lanzar error si el grupo no tiene permisos', async () => {
      const session = {
        usuarioAuditoria: 'user1',
        idEntidad: 'ent1',
        nombreRol: 'ROL',
      }
      mockTramiteCertificacionService.buscarPorId.mockResolvedValue({
        tramitePasoActual: { id: 'paso1' },
        tramite: { idEntidad: 'ent1' },
      })
      mockAsignacionAgenciaService.obtenerAsignaciones.mockResolvedValue([])
      mockAsignacionAgenciaService.validarAsignacion.mockReturnValue(undefined)
      mockTramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol: { id: 'rol1' },
        tramitePaso: {
          id: 'paso1',
          idGrupo: 'grupo1',
          nodo: { configuracion: {} },
        },
      })
      mockGrupoService.listarGruposPorIdUsuario.mockResolvedValue([
        { id: 'otroGrupo' },
      ])

      await expect(
        service.reclamarCertificado('tramite1', session as any)
      ).rejects.toThrow(NotFoundException)
    })
  })
})
