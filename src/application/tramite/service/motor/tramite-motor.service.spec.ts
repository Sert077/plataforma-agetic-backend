import { PeticionService } from '@/application/entidad/service/peticion.service'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { NodoService } from '@/application/flujo/service/nodo.service'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { socktService } from '@/core/events/service/socket.service'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { Test, TestingModule } from '@nestjs/testing'
import { TramiteCertificacionRepository } from '../../repository/tramite-certificacion.repository'
import { TramitePasoRepository } from '../../repository/tramite-paso.repository'
import { BitacoraTramiteService } from '../bitacora-tramite.service'
import { DecisionService } from '../decision.service'
import { TramiteNotificacionService } from '../tramite-notificacion.service'
import { TramitePasoService } from '../tramite-paso.service'
import { IOPPasoStrategy } from './strategy/iop-motor.strategy'
import {
  ACCION_EXTRA,
  RUN_MOTOR,
  TramiteMotorService1,
} from './tramite-motor.service'
import { MotorFactory } from './strategy/motor.factory'
import { NodoTipo } from '@/application/flujo/constant'
import {
  EstadoIop,
  TramiteCertificacionTipo,
  TramitePasoEstado,
} from '../../constants'
import { EntityManager } from 'typeorm'
import { FormularioPasoStrategy } from './strategy/formulario-motor.strategy'
import { StatusBandejaTramitePaso, USUARIO_SISTEMA } from '@/common/constants'
import { BitacoraTramite } from '../../entity/bitacora-tramite.entity'
import { SesionDto } from '@/common/dto/sesion.dto'
import { NotFoundException, PreconditionFailedException } from '@nestjs/common'
import { TramiteNotificacion } from '../../entity/tramite-notificacion.entity'
import { Peticion } from '@/application/entidad/entity'

const fakeEntityManager = {} as EntityManager
const opMock = async (op) => {
  return await op(fakeEntityManager)
}

describe('TramiteMotorService', () => {
  let service: TramiteMotorService1
  let tramitePasoRepository: jest.Mocked<TramitePasoRepository>
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let nodoService: jest.Mocked<NodoService>
  let motorFactory: jest.Mocked<MotorFactory>
  let eventEmitter: jest.Mocked<EventEmitter2>
  let tramiteCertificacionRepository: jest.Mocked<TramiteCertificacionRepository>
  let conexionService: jest.Mocked<ConexionService>
  let socket: jest.Mocked<socktService>
  let bitacoraService: jest.Mocked<BitacoraTramiteService>
  let tramiteNotificacionService: jest.Mocked<TramiteNotificacionService>
  let peticionService: jest.Mocked<PeticionService>
  let decisionService: jest.Mocked<DecisionService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteMotorService1,
        {
          provide: TramitePasoRepository,
          useValue: {
            runTransaction: jest.fn(),
          },
        },
        {
          provide: TramitePasoService,
          useValue: {
            obtenerPasoPorIdCertificacionYIdNodo: jest.fn(),
            actualizar: jest.fn(),
            obtenerPasoNodo: jest.fn(),
          },
        },
        {
          provide: NodoService,
          useValue: {
            obtenerNodoConfiguracion: jest.fn(),
          },
        },
        {
          provide: MotorFactory,
          useValue: {
            obtenerEstrategiaMotor: jest.fn(),
          },
        },
        {
          provide: EventEmitter2,
          useValue: {
            emit: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionRepository,
          useValue: {
            actualizar: jest.fn(),
          },
        },
        {
          provide: ConexionService,
          useValue: {
            obtenerConexionesDeUnNodo: jest.fn(),
            obtenerNodosDestino: jest.fn(),
          },
        },
        {
          provide: socktService,
          useValue: {
            refreshTramiteCertificacion: jest.fn(),
          },
        },
        {
          provide: BitacoraTramiteService,
          useValue: {
            crear: jest.fn(),
          },
        },
        {
          provide: TramiteNotificacionService,
          useValue: {
            obtenerPorPaso: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: PeticionService,
          useValue: {
            obtenerPorId: jest.fn(),
            evaluarNotificacion: jest.fn(),
          },
        },
        {
          provide: DecisionService,
          useValue: {
            crear: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<TramiteMotorService1>(TramiteMotorService1)
    tramitePasoRepository = module.get(TramitePasoRepository)
    tramitePasoService = module.get(TramitePasoService)
    nodoService = module.get(NodoService)
    motorFactory = module.get(MotorFactory)
    eventEmitter = module.get(EventEmitter2)
    tramiteCertificacionRepository = module.get(TramiteCertificacionRepository)
    conexionService = module.get(ConexionService)
    socket = module.get(socktService)
    bitacoraService = module.get(BitacoraTramiteService)
    tramiteNotificacionService = module.get(TramiteNotificacionService)
    peticionService = module.get(PeticionService)
    decisionService = module.get(DecisionService)
  })

  describe('procesarNodo', () => {
    it('debería ejecutar un paso automático (IOP) y emitir un evento para procesar el siguiente paso', async () => {
      const nodoIop = new Nodo({ id: 'n0001', tipo: NodoTipo.IOP })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const iopPasoStrategyMock: IOPPasoStrategy = {
        ejecutarNodo: jest.fn().mockResolvedValue(true),
        obtenerIdNodoSiguiente: jest.fn().mockResolvedValue('ns0001'),
      } as unknown as IOPPasoStrategy
      const conexiones = [new Conexion({ id: 'c0001', destino: 'ns0001' })]
      const spyProcesarCreacionPaso = jest
        .spyOn(service, 'procesarCreacionDePaso')
        .mockResolvedValue({
          newPaso: new TramitePaso({
            id: 'tp0001',
          }),
          idPasoProcesado: undefined,
        })
      nodoService.obtenerNodoConfiguracion.mockResolvedValue(nodoIop)
      motorFactory.obtenerEstrategiaMotor.mockReturnValue(iopPasoStrategyMock)
      tramiteCertificacionRepository.actualizar.mockResolvedValue({} as any)
      tramitePasoRepository.runTransaction.mockImplementation(opMock)
      socket.refreshTramiteCertificacion.mockResolvedValue()
      conexionService.obtenerConexionesDeUnNodo.mockResolvedValue(conexiones)
      eventEmitter.emit.mockReturnValue(true)

      const idNodo = 'n0001'
      const esReintento = false
      await service.procesarNodo(idNodo, tramiteCertificacion, esReintento)

      expect(spyProcesarCreacionPaso).toHaveBeenCalledWith(
        nodoIop,
        tramiteCertificacion,
        iopPasoStrategyMock,
        esReintento
      )
      expect(iopPasoStrategyMock.ejecutarNodo).toHaveBeenCalled()
      expect(iopPasoStrategyMock.obtenerIdNodoSiguiente).toHaveBeenCalled()
      expect(conexionService.obtenerConexionesDeUnNodo).toHaveBeenCalled()
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        RUN_MOTOR,
        'ns0001',
        tramiteCertificacion
      )
    })

    it('debería ejecutar un paso manual (FORMULARIO) y no emitir un evento para procesar el siguiente paso', async () => {
      const nodoForm = new Nodo({ id: 'n0001', tipo: NodoTipo.FORM })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const formPasoStrategyMock: FormularioPasoStrategy = {
        ejecutarNodo: jest.fn().mockResolvedValue(true),
        obtenerIdNodoSiguiente: jest.fn(),
      } as unknown as FormularioPasoStrategy
      const conexiones = [new Conexion({ id: 'c0001', destino: 'ns0001' })]
      const spyProcesarCreacionPaso = jest
        .spyOn(service, 'procesarCreacionDePaso')
        .mockResolvedValue({
          newPaso: new TramitePaso({
            id: 'tp0001',
          }),
          idPasoProcesado: undefined,
        })
      nodoService.obtenerNodoConfiguracion.mockResolvedValue(nodoForm)
      motorFactory.obtenerEstrategiaMotor.mockReturnValue(formPasoStrategyMock)
      tramiteCertificacionRepository.actualizar.mockResolvedValue({} as any)
      tramitePasoRepository.runTransaction.mockImplementation(opMock)
      socket.refreshTramiteCertificacion.mockResolvedValue()
      conexionService.obtenerConexionesDeUnNodo.mockResolvedValue(conexiones)
      eventEmitter.emit.mockReturnValue(true)

      const idNodo = 'n0001'
      const esReintento = false
      await service.procesarNodo(idNodo, tramiteCertificacion, esReintento)

      expect(spyProcesarCreacionPaso).toHaveBeenCalledWith(
        nodoForm,
        tramiteCertificacion,
        formPasoStrategyMock,
        esReintento
      )
      expect(formPasoStrategyMock.ejecutarNodo).toHaveBeenCalled()
      expect(formPasoStrategyMock.obtenerIdNodoSiguiente).not.toHaveBeenCalled()
      expect(conexionService.obtenerConexionesDeUnNodo).not.toHaveBeenCalled()
      expect(eventEmitter.emit).not.toHaveBeenCalled()
    })
  })

  describe('procesarCreacionDePaso', () => {
    it('debería retornar un paso de trámite nuevo, si el nodo se ejecuta por primera vez', async () => {
      tramitePasoService.obtenerPasoPorIdCertificacionYIdNodo.mockResolvedValue(
        null
      )

      const nodoForm = new Nodo({ id: 'n0001', tipo: NodoTipo.FORM })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const nuevoTramitePaso = new TramitePaso({ id: 'tp0001' })
      const formPasoStrategyMock: FormularioPasoStrategy = {
        crearTramitePaso: jest.fn().mockResolvedValue(nuevoTramitePaso),
      } as unknown as FormularioPasoStrategy
      const esReintento = false
      const result = await service.procesarCreacionDePaso(
        nodoForm,
        tramiteCertificacion,
        formPasoStrategyMock,
        esReintento
      )

      expect(formPasoStrategyMock.crearTramitePaso).toHaveBeenCalled()
      expect(result).toEqual({
        newPaso: nuevoTramitePaso,
        idPasoProcesado: undefined,
      })
    })

    it('debería retornar el paso de trámite existente, si el nodo ya fue ejecutado y aún no se encuentra concluido', async () => {
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
      })
      tramitePasoService.obtenerPasoPorIdCertificacionYIdNodo.mockResolvedValue(
        tramitePaso
      )

      const nodoForm = new Nodo({ id: 'n0001', tipo: NodoTipo.FORM })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const formPasoStrategyMock: FormularioPasoStrategy = {
        crearTramitePaso: jest.fn(),
      } as unknown as FormularioPasoStrategy
      const esReintento = false
      const result = await service.procesarCreacionDePaso(
        nodoForm,
        tramiteCertificacion,
        formPasoStrategyMock,
        esReintento
      )

      expect(formPasoStrategyMock.crearTramitePaso).not.toHaveBeenCalled()
      expect(result).toEqual({
        newPaso: tramitePaso,
        idPasoProcesado: undefined,
      })
    })

    it('debería retornar un paso de trámite nuevo, si el nodo se reinicia por observación', async () => {
      const pasoConcluido = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
      })
      tramitePasoService.obtenerPasoPorIdCertificacionYIdNodo.mockResolvedValue(
        pasoConcluido
      )
      tramitePasoService.actualizar.mockResolvedValue({ id: pasoConcluido.id })

      const nodoForm = new Nodo({ id: 'n0001', tipo: NodoTipo.FORM })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const nuevoTramitePaso = new TramitePaso({ id: 'tp0001' })
      const formPasoStrategyMock: FormularioPasoStrategy = {
        crearTramitePaso: jest.fn().mockResolvedValue(nuevoTramitePaso),
      } as unknown as FormularioPasoStrategy
      const esReintento = false
      const result = await service.procesarCreacionDePaso(
        nodoForm,
        tramiteCertificacion,
        formPasoStrategyMock,
        esReintento
      )

      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        pasoConcluido.id,
        {
          estado: TramitePasoEstado.INACTIVO,
          esReintento,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(formPasoStrategyMock.crearTramitePaso).toHaveBeenCalled()
      expect(result).toEqual({
        newPaso: nuevoTramitePaso,
        idPasoProcesado: pasoConcluido.id,
      })
    })
  })

  describe('forzarPaso', () => {
    it('debería forzar la ejecución de un paso y emitir un evento para procesar el siguiente paso', async () => {
      const nodoIop = new Nodo({ id: 'n0001', tipo: NodoTipo.IOP })
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.ERROR,
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
        idTramitePasoActual: tramitePasoActual.id,
      })
      const nuevoTramitePaso = new TramitePaso({ id: 'tp0002' })
      const iopPasoStrategyMock: IOPPasoStrategy = {
        crearTramitePaso: jest.fn().mockResolvedValue(nuevoTramitePaso),
        forzarEjecucion: jest.fn().mockResolvedValue(true),
        obtenerIdNodoSiguiente: jest.fn().mockResolvedValue('ns0001'),
      } as unknown as IOPPasoStrategy
      const conexiones = [new Conexion({ id: 'c0001', destino: 'ns0001' })]
      nodoService.obtenerNodoConfiguracion.mockResolvedValue(nodoIop)
      motorFactory.obtenerEstrategiaMotor.mockReturnValue(iopPasoStrategyMock)

      tramitePasoService.actualizar.mockResolvedValue({ id: 'tp0001' }) //
      bitacoraService.crear.mockResolvedValue({} as BitacoraTramite)

      tramiteCertificacionRepository.actualizar.mockResolvedValue({} as any)
      tramitePasoRepository.runTransaction.mockImplementation(opMock)
      socket.refreshTramiteCertificacion.mockResolvedValue()
      conexionService.obtenerConexionesDeUnNodo.mockResolvedValue(conexiones)
      eventEmitter.emit.mockReturnValue(true)

      const body = {}
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      await service.forzarPaso(
        tramitePasoActual,
        tramiteCertificacion,
        body,
        session
      )

      expect(iopPasoStrategyMock.crearTramitePaso).toHaveBeenCalled()
      expect(iopPasoStrategyMock.forzarEjecucion).toHaveBeenCalledWith(
        nuevoTramitePaso.id,
        nodoIop,
        tramiteCertificacion,
        body,
        session,
        fakeEntityManager
      )
      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        tramitePasoActual.id,
        {
          accion: ACCION_EXTRA.FORZAR,
          estado: TramitePasoEstado.INACTIVO,
        },
        session.usuarioAuditoria,
        fakeEntityManager
      )
      expect(bitacoraService.crear).toHaveBeenCalled()
      expect(iopPasoStrategyMock.obtenerIdNodoSiguiente).toHaveBeenCalled()
      expect(conexionService.obtenerConexionesDeUnNodo).toHaveBeenCalled()
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        RUN_MOTOR,
        'ns0001',
        tramiteCertificacion
      )
    })

    it('debería lanzar un error si el tipo de paso no se puede forzar', async () => {
      const nodoForm = new Nodo({ id: 'n0001', tipo: NodoTipo.FORM })
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
        idTramitePasoActual: tramitePasoActual.id,
      })
      nodoService.obtenerNodoConfiguracion.mockResolvedValue(nodoForm)

      const forzaPaso = () =>
        service.forzarPaso(
          tramitePasoActual,
          tramiteCertificacion,
          {},
          {} as SesionDto
        )

      await expect(forzaPaso()).rejects.toBeInstanceOf(NotFoundException)
      await expect(forzaPaso()).rejects.toThrow(
        'El paso actual no esta habilitado para derivar'
      )
    })

    it('debería lanzar un error si el paso no se encuentra en estado de ERROR', async () => {
      const nodoIop = new Nodo({ id: 'n0001', tipo: NodoTipo.IOP })
      const tramitePasoActual = new TramitePaso({
        id: 'tp0001',
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
      })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
        idTramitePasoActual: tramitePasoActual.id,
      })
      nodoService.obtenerNodoConfiguracion.mockResolvedValue(nodoIop)

      const forzarPaso = () =>
        service.forzarPaso(
          tramitePasoActual,
          tramiteCertificacion,
          {},
          {} as SesionDto
        )

      await expect(forzarPaso()).rejects.toBeInstanceOf(NotFoundException)
      await expect(forzarPaso()).rejects.toThrow(
        'Solo se pueden forzar los pasos errados'
      )
    })
  })

  describe('derivarPaso', () => {
    it('debería retornar true si la derivación a un siguiente paso fue exitosa', async () => {
      const nodosDestino = [new Nodo({ id: 'ns0001' })]
      conexionService.obtenerNodosDestino.mockResolvedValue(nodosDestino)
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tp0001' })
      bitacoraService.crear.mockResolvedValue({} as any)
      tramitePasoRepository.runTransaction.mockImplementation(opMock)
      eventEmitter.emit.mockReturnValue(true)

      const idTramitePaso = 'tp0001'
      const idNodoDestino = 'ns0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          nodo: new Nodo({ tipo: NodoTipo.DECISION }),
          estadoBandeja: StatusBandejaTramitePaso.ERROR,
        }),
      })
      const session = { usuarioAuditoria: 'u0001' } as SesionDto
      const result = await service.DerivarPaso(
        idTramitePaso,
        idNodoDestino,
        tramiteCertificacion,
        session
      )

      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        idTramitePaso,
        {
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
          accion: ACCION_EXTRA.DERIVAR,
        },
        session.usuarioAuditoria,
        fakeEntityManager
      )
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        RUN_MOTOR,
        'ns0001',
        tramiteCertificacion
      )
      expect(result).toBeTruthy()
    })

    it('debería lanzar un error si el tipo de paso no se puede derivar manualmente', async () => {
      tramitePasoRepository.runTransaction.mockImplementation(opMock)
      const idTramitePaso = 'tp0001'
      const idNodoDestino = 'ns0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          nodo: new Nodo({ tipo: NodoTipo.FORM }),
          estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        }),
      })

      const derivarPaso = () =>
        service.DerivarPaso(
          idTramitePaso,
          idNodoDestino,
          tramiteCertificacion,
          {} as SesionDto
        )

      await expect(derivarPaso()).rejects.toBeInstanceOf(NotFoundException)
      await expect(derivarPaso()).rejects.toThrow(
        'El paso actual no esta habilitado para derivar'
      )
    })

    it('debería lanzar un error si el paso no se encuentra en estado de ERROR', async () => {
      tramitePasoRepository.runTransaction.mockImplementation(opMock)
      const idTramitePaso = 'tp0001'
      const idNodoDestino = 'ns0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
          nodo: new Nodo({ tipo: NodoTipo.DECISION }),
          estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        }),
      })

      const derivarPaso = () =>
        service.DerivarPaso(
          idTramitePaso,
          idNodoDestino,
          tramiteCertificacion,
          {} as SesionDto
        )

      await expect(derivarPaso()).rejects.toBeInstanceOf(NotFoundException)
      await expect(derivarPaso()).rejects.toThrow(
        'El paso actual no tiene errores'
      )
    })
  })

  describe('notificacionAsincrona', () => {
    it('debería ejecutar el nodo IOP asincrono y emitir un evento para procesar el siguiente paso', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const iopPasoStrategyMock: IOPPasoStrategy = {
        obtenerIdNodoSiguiente: jest.fn().mockResolvedValue('ns0001'),
      } as unknown as IOPPasoStrategy
      const conexiones = [new Conexion({ id: 'c0001', destino: 'ns0001' })]
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoEditable: EstadoIop.PETICION_NOTIFICACION,
        nodo: new Nodo({ id: 'n0001', tipo: NodoTipo.IOP, idRecurso: 'p0001' }),
      })
      const tramiteNotificacion = new TramiteNotificacion({
        id: 'tn0001',
      })
      const peticion = new Peticion({
        id: 'p0001',
        configuracion: {
          notificacion: {
            evaluador: {
              mapeoConfig: {},
              expresion: '',
            },
          },
        },
      })
      const contexto = {}
      tramitePasoService.obtenerPasoNodo.mockResolvedValue(tramitePaso)
      tramiteNotificacionService.obtenerPorPaso.mockResolvedValue(
        tramiteNotificacion
      )
      tramiteNotificacionService.actualizar.mockResolvedValue()
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      peticionService.evaluarNotificacion.mockReturnValue(contexto)
      decisionService.crear.mockResolvedValue({ id: 'd0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tp0001' })
      tramitePasoRepository.runTransaction.mockImplementation(opMock)
      socket.refreshTramiteCertificacion.mockResolvedValue()
      conexionService.obtenerConexionesDeUnNodo.mockResolvedValue(conexiones)
      motorFactory.obtenerEstrategiaMotor.mockReturnValue(iopPasoStrategyMock)
      eventEmitter.emit.mockReturnValue(true)

      const idTramitePaso = 'tp0001'
      const bodyNotificacion = { estado: 'PAGADO' }
      await service.notificacionAsincrona(
        tramiteCertificacion,
        idTramitePaso,
        bodyNotificacion
      )

      expect(peticionService.evaluarNotificacion).toHaveBeenCalledWith(
        bodyNotificacion,
        peticion
      )
      expect(tramitePasoService.actualizar).toHaveBeenCalledWith(
        idTramitePaso,
        {
          estadoEditable: EstadoIop.NOTIFICACION_EXITOSA,
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        },
        USUARIO_SISTEMA,
        fakeEntityManager
      )
      expect(iopPasoStrategyMock.obtenerIdNodoSiguiente).toHaveBeenCalled()
      expect(conexionService.obtenerConexionesDeUnNodo).toHaveBeenCalled()
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        RUN_MOTOR,
        'ns0001',
        tramiteCertificacion
      )
    })

    it('debería lanzar un error si el paso no se encuentra PENDIENTE DE NOTIFICACIÓN', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoEditable: EstadoIop.PETICION_EN_CURSO,
        nodo: new Nodo({ id: 'n0001', tipo: NodoTipo.IOP, idRecurso: 'p0001' }),
      })
      tramitePasoService.obtenerPasoNodo.mockResolvedValue(tramitePaso)

      const idTramitePaso = 'tp0001'
      const bodyNotificacion = { estado: 'PROCESADO' }
      const notificarPago = () =>
        service.notificacionAsincrona(
          tramiteCertificacion,
          idTramitePaso,
          bodyNotificacion
        )

      await expect(notificarPago()).rejects.toBeInstanceOf(
        PreconditionFailedException
      )
      await expect(notificarPago()).rejects.toThrow(
        'El paso no se encuentra en pendiente de notificación'
      )
    })
  })

  describe('procesarInicio', () => {
    it('debería ejecutar el nodo inicio', async () => {
      const nodoInicio = new Nodo({ id: 'n0001', tipo: NodoTipo.INICIO })
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const iopPasoStrategyMock: IOPPasoStrategy = {
        ejecutarNodo: jest.fn().mockResolvedValue(true),
        obtenerIdNodoSiguiente: jest.fn().mockResolvedValue('ns0001'),
      } as unknown as IOPPasoStrategy
      const conexiones = [new Conexion({ id: 'c0001', destino: 'ns0001' })]

      const spyProcesarCreacionPaso = jest
        .spyOn(service, 'procesarCreacionDePaso')
        .mockResolvedValue({
          newPaso: new TramitePaso({
            id: 'tp0001',
          }),
          idPasoProcesado: undefined,
        })
      motorFactory.obtenerEstrategiaMotor.mockReturnValue(iopPasoStrategyMock)
      tramiteCertificacionRepository.actualizar.mockResolvedValue({} as any)
      tramitePasoRepository.runTransaction.mockImplementation(opMock)
      conexionService.obtenerConexionesDeUnNodo.mockResolvedValue(conexiones)

      const result = await service.procesarInicio(
        nodoInicio,
        tramiteCertificacion,
        fakeEntityManager
      )

      expect(spyProcesarCreacionPaso).toHaveBeenCalledWith(
        nodoInicio,
        tramiteCertificacion,
        iopPasoStrategyMock,
        undefined,
        fakeEntityManager
      )
      expect(iopPasoStrategyMock.ejecutarNodo).toHaveBeenCalled()
      expect(iopPasoStrategyMock.obtenerIdNodoSiguiente).toHaveBeenCalled()
      expect(conexionService.obtenerConexionesDeUnNodo).toHaveBeenCalled()
      expect(result).toEqual({
        idNodoSiguiente: 'ns0001',
        tramiteCertificacion,
      })
    })
  })
})
