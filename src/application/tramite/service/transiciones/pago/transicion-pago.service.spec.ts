import { FormularioService } from '@/application/entidad/service/formulario.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { EstadoFormulario, EstadoPago } from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import { StatusBandejaTramitePaso, USUARIO_SISTEMA } from '@/common/constants'
import { SesionDto } from '@/common/dto/sesion.dto'
import { EstadoPPE } from '@/core/external-services/ppe/constant'
import { NotificacionDto } from '@/core/external-services/ppe/dto/notificacion.dto'
import { BadRequestException } from '@nestjs/common'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { Test, TestingModule } from '@nestjs/testing'
import { BitacoraTramiteService } from '../../bitacora-tramite.service'
import { TramiteAprobacionService } from '../../tramite-aprobacion.service'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { TramitePpeService } from './tramite-ppe.service'
import { TransicionPagoService } from './transicion-pago.service'

jest.mock('src/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('TransicionPagoService', () => {
  let service: TransicionPagoService
  let tramitePpeService: jest.Mocked<TramitePpeService>
  let tramiteCertificacionService: jest.Mocked<TramiteCertificacionService>
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let conexionService: jest.Mocked<ConexionService>
  let eventEmitter: jest.Mocked<EventEmitter2>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransicionPagoService,
        {
          provide: TramitePpeService,
          useValue: {
            pagar: jest.fn(),
            notificar: jest.fn(),
            continuarPagoExitoso: jest.fn(),
          },
        },
        {
          provide: TramiteAprobacionService,
          useValue: {
            buscarPorUuidDocumento: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionService,
          useValue: {
            buscarPorCodigoTransaccion: jest.fn(),
            buscarPorId: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionRepository,
          useValue: {
            actualizarCamino: jest.fn(),
          },
        },
        {
          provide: TramitePasoService,
          useValue: {
            actualizar: jest.fn(),
          },
        },
        {
          provide: BitacoraTramiteService,
          useValue: {},
        },
        {
          provide: ConexionService,
          useValue: {
            obtenerConexionesDeUnNodo: jest.fn(),
          },
        },
        {
          provide: FormularioService,
          useValue: {},
        },
        {
          provide: EventEmitter2,
          useValue: {
            emit: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<TransicionPagoService>(TransicionPagoService)
    tramitePpeService = module.get(TramitePpeService)
    tramiteCertificacionService = module.get(TramiteCertificacionService)
    tramitePasoService = module.get(TramitePasoService)
    conexionService = module.get(ConexionService)
    eventEmitter = module.get(EventEmitter2)
  })

  describe('ejecutar', () => {
    it('debería procesar la transición PENDIENTE_DE_PAGO a SOLICITUD_PAGO_GENERADA al llamar a la transición "pagar"', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          estadoEditable: EstadoPago.PENDIENTE_DE_PAGO,
          nodo: new Nodo({ tipo: NodoTipo.PPE }),
        }),
      })
      const resPago = {
        codigoTransaccion: 'codTransaccion0001',
        urlRedireccion: 'https://ppe.com/pago',
      }
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tc0001' })
      tramitePpeService.pagar.mockResolvedValue(resPago)

      const idTramiteCertificacion = 'tc0001'
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const result = await service.ejecutar('pagar', {
        idTramiteCertificacion,
        session,
        undefined,
      })

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        tramiteCertificacion.tramitePasoActual.id,
        {
          estadoEditable: EstadoPago.SOLICITUD_PAGO_GENERADA,
        },
        session.usuarioAuditoria,
        undefined
      )
      expect(result).toEqual(resPago)
    })

    it('debería lanzar un error al llamar a la transición "pagar", si el nodo actual no es de tipo PPE', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          estadoEditable: EstadoFormulario.PENDIENTE,
          nodo: new Nodo({ tipo: NodoTipo.FORM }),
        }),
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )

      const idTramiteCertificacion = 'tc0001'
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const ejecutarPago = () =>
        service.ejecutar('pagar', {
          idTramiteCertificacion,
          session,
          undefined,
        })

      await expect(ejecutarPago()).rejects.toBeInstanceOf(BadRequestException)
      await expect(ejecutarPago()).rejects.toThrow(
        'pagar, no es una transición valida para el nodo actual (formulario)'
      )
    })

    it('debería lanzar un error  al llamar a la transición "notificar_pagado", si el estado actual es PENDIENTE_DE_PAGO', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          estadoEditable: EstadoPago.PENDIENTE_DE_PAGO,
          nodo: new Nodo({ tipo: NodoTipo.PPE }),
        }),
      })
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )

      const notificacionPPE = {
        finalizado: true,
        estado: EstadoPPE.PROCESADO,
        codigoSeguimiento: 'cs0001',
      } as NotificacionDto
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const ejecutarNotificacion = () =>
        service.ejecutar('notificar_pagado', {
          idTramiteCertificacion: tramiteCertificacion.id,
          notificacionPPE,
          session,
        })

      await expect(ejecutarNotificacion()).rejects.toBeInstanceOf(
        BadRequestException
      )
      await expect(ejecutarNotificacion()).rejects.toThrow(
        'notificar_pagado, no es una transición valida desde el estado PENDIENTE_DE_PAGO'
      )
    })

    it('debería emitir un evento para la ejecución del siguiente paso, al llamar a la transición "continuar"', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          estadoEditable: EstadoPago.PAGADO,
          nodo: new Nodo({
            tipo: NodoTipo.PPE,
            configuracion: {
              habilitarEstados: false,
            },
          }),
        }),
      })
      const resContinuar = {
        mensage: 'Pago exitoso verificado.',
      }
      const conexiones = [new Conexion({ id: 'c0001' })]
      tramiteCertificacionService.buscarPorId.mockResolvedValue(
        tramiteCertificacion
      )
      tramitePpeService.continuarPagoExitoso.mockResolvedValue(resContinuar)
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tc0001' })
      conexionService.obtenerConexionesDeUnNodo.mockResolvedValue(conexiones)
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tc0001' })
      eventEmitter.emit.mockReturnValue(true)

      const idTramiteCertificacion = 'tc0001'
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const result = await service.ejecutar('continuar', {
        idTramiteCertificacion,
        session,
      })

      expect(tramiteCertificacionService.buscarPorId).toHaveBeenCalled()
      expect(tramitePpeService.continuarPagoExitoso).toHaveBeenCalled()
      expect(tramitePasoService.actualizar).toHaveBeenNthCalledWith(
        2,
        tramiteCertificacion.tramitePasoActual.id,
        {
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
          fechaConclusionAtencion: expect.any(Date),
        },
        session.usuarioAuditoria,
        undefined
      )
      expect(conexionService.obtenerConexionesDeUnNodo).toHaveBeenCalled()
      expect(eventEmitter.emit).toHaveBeenCalled()
      expect(result).toEqual(resContinuar)
    })
  })

  describe('handleNotificacionPPE', () => {
    it('debería procesar la notificación del servicio de pagos', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
      })
      tramiteCertificacionService.buscarPorCodigoTransaccion.mockResolvedValue(
        tramiteCertificacion
      )
      const spyEjecutar = jest
        .spyOn(service, 'ejecutar')
        .mockResolvedValue(true)

      const notificacionPPE = {
        finalizado: true,
        estado: EstadoPPE.PROCESADO,
        codigoSeguimiento: 'cs0001',
      } as NotificacionDto
      await service.handleNotificacionPPE(notificacionPPE)

      expect(
        tramiteCertificacionService.buscarPorCodigoTransaccion
      ).toHaveBeenCalled()
      expect(spyEjecutar).toHaveBeenCalledWith('notificar_pagado', {
        idTramiteCertificacion: 'tc0001',
        notificacionPPE,
        session: {
          usuarioAuditoria: USUARIO_SISTEMA,
          idRol: 'id-sistema',
          nombreRol: 'Sistema',
        },
      })
    })
  })
})
