import { Credencial } from '@/application/entidad/entity'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { NodoTipo } from '@/application/flujo/constant'
import { EstadoFormulario, EstadoPago } from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePago } from '@/application/tramite/entity/tramite-pago.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { SesionDto } from '@/common/dto/sesion.dto'
import { TextService } from '@/common/lib/text.service'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { socktService } from '@/core/events/service/socket.service'
import { EstadoPPE } from '@/core/external-services/ppe/constant'
import { NotificacionDto } from '@/core/external-services/ppe/dto/notificacion.dto'
import {
  RespuestaConsultaPagoDto,
  RespuestaPagoDto,
} from '@/core/external-services/ppe/dto/respuesta-pago.dto'
import { PPEService } from '@/core/external-services/ppe/ppe.service'
import { Usuario } from '@/core/usuario/entity/usuario.entity'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { BadRequestException, ConflictException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePagoService } from '../../tramite-pago.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { TramiteProductoService } from '../../tramite-producto.service'
import { TramitePpeService } from './tramite-ppe.service'

describe('TramitePpeService', () => {
  let service: TramitePpeService
  let tramiteCertificacionService: jest.Mocked<TramiteCertificacionService>
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let tramitePagoService: jest.Mocked<TramitePagoService>
  let ppeService: jest.Mocked<PPEService>
  let usuarioService: jest.Mocked<UsuarioService>
  let tramiteProductoService: jest.Mocked<TramiteProductoService>
  let credencialService: jest.Mocked<CredencialService>
  let socket: jest.Mocked<socktService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramitePpeService,
        {
          provide: TramiteCertificacionService,
          useValue: {
            buscarPorId: jest.fn(),
          },
        },
        {
          provide: TramitePasoService,
          useValue: {
            validacionAccesoAInformacion: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: TramitePagoService,
          useValue: {
            crear: jest.fn(),
            obtenerPorCodigoSeguimiento: jest.fn(),
            obtenerPorIdTramitePaso: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: PPEService,
          useValue: {
            realizarPago: jest.fn(),
            getEstadoTransaccion: jest.fn(),
          },
        },
        {
          provide: UsuarioService,
          useValue: {
            obtenerPorId: jest.fn(),
          },
        },
        {
          provide: TramiteProductoService,
          useValue: {
            listarPorIdTramitePaso: jest.fn(),
          },
        },
        {
          provide: CredencialService,
          useValue: {
            obtenerPorId: jest.fn(),
          },
        },
        {
          provide: socktService,
          useValue: {
            refreshTramiteCertificacion: jest.fn(),
          },
        },
        {
          provide: TramitePagoService,
          useValue: {
            crear: jest.fn(),
            obtenerPorCodigoSeguimiento: jest.fn(),
            obtenerPorIdTramitePaso: jest.fn(),
            actualizar: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<TramitePpeService>(TramitePpeService)
    tramiteCertificacionService = module.get(TramiteCertificacionService)
    tramitePasoService = module.get(TramitePasoService)
    tramitePagoService = module.get(TramitePagoService)
    ppeService = module.get(PPEService)
    usuarioService = module.get(UsuarioService)
    tramiteProductoService = module.get(TramiteProductoService)
    credencialService = module.get(CredencialService)
    socket = module.get(socktService)
  })

  describe('pagar', () => {
    beforeEach(() => {
      tramiteCertificacionService.buscarPorId.mockResolvedValue({
        tramite: {
          idEntidad: '0001',
        },
      } as TramiteCertificacion)
      tramitePasoService.validacionAccesoAInformacion.mockResolvedValue({
        usuarioRol: {} as UsuarioRol,
        tramitePaso: {
          nodo: {
            configuracion: {},
          },
        } as TramitePaso,
      })
      usuarioService.obtenerPorId.mockResolvedValue({
        persona: {
          nombres: 'Jose',
          primerApellido: 'Lopez',
          segundoApellido: 'Perez',
        },
      } as Usuario)
      tramiteProductoService.listarPorIdTramitePaso.mockResolvedValue([])
      credencialService.obtenerPorId.mockResolvedValue({
        credencial: 'Bearer xyz',
      } as Credencial)
    })

    it('debería retornar codigo de tránsacción y url de redirección para pago exitoso', async () => {
      ppeService.realizarPago.mockResolvedValue({
        finalizado: true,
        mensaje: 'Pago exitoso',
        datos: {
          codigoTransaccion: 'd99dfd990',
          urlRedireccion: 'https://ppe.com/pago',
        },
      } as RespuestaPagoDto)
      tramitePagoService.crear.mockResolvedValue({} as TramitePago)

      const idTramiteCertificacion = TextService.generateUuid()
      const session = {} as SesionDto
      const result = await service.pagar(idTramiteCertificacion, session)

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalledWith(
        idTramiteCertificacion,
        undefined
      )
      expect(result).toEqual({
        codigoTransaccion: 'd99dfd990',
        urlRedireccion: 'https://ppe.com/pago',
      })
    })

    it('debería lanzar un error si no se pudo procesar el pago', async () => {
      ppeService.realizarPago.mockResolvedValue({
        finalizado: false,
        mensaje: 'Código de orden repetido',
      } as RespuestaPagoDto)

      const idTramiteCertificacion = TextService.generateUuid()
      const session = {} as SesionDto

      await expect(
        service.pagar(idTramiteCertificacion, session)
      ).rejects.toBeInstanceOf(ConflictException)
      await expect(
        service.pagar(idTramiteCertificacion, session)
      ).rejects.toThrow('Código de orden repetido')
    })
  })

  describe('notificar', () => {
    it('debería retornar un mensaje exitoso de notificación procesada', async () => {
      tramitePagoService.obtenerPorCodigoSeguimiento.mockResolvedValue(
        {} as TramitePago
      )
      tramitePagoService.actualizar.mockResolvedValue()
      socket.refreshTramiteCertificacion.mockResolvedValue()

      const idTramiteCertificacion = TextService.generateUuid()
      const notificacionPPE = {
        codigoSeguimiento: 'abc',
      } as NotificacionDto
      const session = {} as SesionDto
      const result = await service.notificar(
        idTramiteCertificacion,
        notificacionPPE,
        session
      )

      expect(
        tramitePagoService.obtenerPorCodigoSeguimiento
      ).toHaveBeenCalledWith(notificacionPPE.codigoSeguimiento, undefined)
      expect(result).toEqual({
        mensaje: `Notificación procesada ${idTramiteCertificacion}.`,
      })
    })
  })

  describe('obtenerEstadoPago', () => {
    it('debería retornar estado y url de redirección', async () => {
      tramiteCertificacionService.buscarPorId.mockResolvedValue({
        tramitePasoActual: {
          estadoEditable: EstadoPago.SOLICITUD_PAGO_GENERADA,
          nodo: {
            tipo: NodoTipo.PPE,
          },
        },
      } as TramiteCertificacion)
      tramitePagoService.obtenerPorIdTramitePaso.mockResolvedValue({
        url: 'https://ppe.com/pago',
      } as TramitePago)

      const idTramiteCertificacion = TextService.generateUuid()
      const result = await service.obtenerEstadoPago(idTramiteCertificacion)

      expect(result).toEqual({
        estado: EstadoPago.SOLICITUD_PAGO_GENERADA,
        urlRedireccion: 'https://ppe.com/pago',
      })
    })

    it('debería lanzar un error si el paso actual no es de tipo PPE', async () => {
      tramiteCertificacionService.buscarPorId.mockResolvedValue({
        tramitePasoActual: {
          estadoEditable: EstadoFormulario.PENDIENTE,
          nodo: {
            tipo: NodoTipo.FORM,
          },
        },
      } as TramiteCertificacion)

      const idTramiteCertificacion = TextService.generateUuid()

      await expect(
        service.obtenerEstadoPago(idTramiteCertificacion)
      ).rejects.toBeInstanceOf(BadRequestException)
      await expect(
        service.obtenerEstadoPago(idTramiteCertificacion)
      ).rejects.toThrow('El trámite no se encuentra en una etapa de pago.')
    })
  })

  describe('verificarEstadoPago', () => {
    it('debería retornar el mismo estado de pago, si el estado es diferente de SOLICITUD_PAGO_GENERADA', async () => {
      tramiteCertificacionService.buscarPorId.mockResolvedValue({
        tramite: {
          idEntidad: '0001',
        },
        tramitePasoActual: {
          estadoEditable: EstadoPago.PAGO_ANULADO,
          nodo: {
            tipo: NodoTipo.PPE,
            configuracion: {
              credencialPpe: '0002',
            },
          },
        },
      } as any)
      tramitePagoService.obtenerPorIdTramitePaso.mockResolvedValue({
        url: 'https://ppe.com/pago',
      } as TramitePago)
      credencialService.obtenerPorId.mockResolvedValue({
        credencial: 'Bearer xyz',
      } as Credencial)

      const idTramiteCertificacion = TextService.generateUuid()
      const result = await service.verificarEstadoPago(idTramiteCertificacion)

      expect(result).toEqual({
        estado: EstadoPago.PAGO_ANULADO,
        urlRedireccion: '',
      })
    })

    it('debería actualizar el estado de pago por consulta a la PPE, si el estado es SOLICITUD_PAGO_GENERADA', async () => {
      tramiteCertificacionService.buscarPorId.mockResolvedValue({
        tramite: {
          idEntidad: '0001',
        },
        tramitePasoActual: {
          estadoEditable: EstadoPago.SOLICITUD_PAGO_GENERADA,
          nodo: {
            tipo: NodoTipo.PPE,
            configuracion: {
              credencialPpe: '0002',
            },
          },
        },
      } as any)
      credencialService.obtenerPorId.mockResolvedValue({
        credencial: 'Bearer xyz',
      } as Credencial)
      tramitePagoService.obtenerPorIdTramitePaso.mockResolvedValue({
        url: 'https://ppe.com/pago',
      } as TramitePago)
      ppeService.getEstadoTransaccion.mockResolvedValue({
        datos: {
          estado: EstadoPPE.PROCESADO,
        },
      } as RespuestaConsultaPagoDto)
      tramitePagoService.actualizar.mockResolvedValue()
      tramitePasoService.actualizar.mockResolvedValue({ id: '0001' })

      const idTramiteCertificacion = TextService.generateUuid()
      const result = await service.verificarEstadoPago(idTramiteCertificacion)

      expect(ppeService.getEstadoTransaccion).toHaveBeenCalled()
      expect(tramitePagoService.actualizar).toHaveBeenCalled()
      expect(tramitePasoService.actualizar).toHaveBeenCalled()
      expect(result).toEqual({
        estado: EstadoPago.PAGADO,
        urlRedireccion: 'https://ppe.com/pago',
      })
    })
  })
})
