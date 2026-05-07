import { BaseService } from '@/common/base'
import {
  EstadoIop,
  nodosTipoAutomaticos,
  TramiteCertificacionTipo,
  TramitePasoEstado,
} from '../../constants'
import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { TramiteCertificacion } from '../../entity/tramite-certificacion.entity'
import { EntityManager } from 'typeorm'
import { MotorFactory } from './strategy/motor.factory'
import { TramitePasoService } from '../tramite-paso.service'
import { NodoService } from '@/application/flujo/service/nodo.service'
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter'
import { TramitePasoRepository } from '../../repository/tramite-paso.repository'
import { TramiteCertificacionRepository } from '../../repository/tramite-certificacion.repository'
import { StatusBandejaTramitePaso, USUARIO_SISTEMA } from '@/common/constants'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { NodoMotor } from './interface/motor.interface'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { socktService } from '@/core/events/service/socket.service'
import { TramitePaso } from '../../entity/tramite-paso.entity'
import { SesionDto } from '@/common/dto/sesion.dto'
import { NodoTipo } from '@/application/flujo/constant'
import { BitacoraTramiteService } from '../bitacora-tramite.service'
import { TramiteNotificacionService } from '../tramite-notificacion.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { TipoEvaluacion } from '../../entity/decision.entity'
import { DecisionService } from '../decision.service'
import { DecisionDto } from '../../dto'

export const RUN_MOTOR = 'run.motor'
export const DERIVAR_MOTOR = 'derivar.motor'
export enum ACCION_EXTRA {
  DERIVAR = 'DERIVAR',
  FORZAR = 'FORZAR',
}
@Injectable()
export class TramiteMotorService1 extends BaseService {
  constructor(
    private tremitePasoRepository: TramitePasoRepository,
    private tramitePasoService: TramitePasoService,
    private nodoService: NodoService,
    private motorFactory: MotorFactory,
    private eventEmitter: EventEmitter2,
    private tramiteCertificacionRepository: TramiteCertificacionRepository,
    private conexionService: ConexionService,
    private socketService: socktService,
    private bitacoraService: BitacoraTramiteService,
    private readonly tramiteNotificacionService: TramiteNotificacionService,
    private readonly peticionService: PeticionService,
    private readonly decisionService: DecisionService
  ) {
    super()
  }

  private EstadosDeReinicio = [
    StatusBandejaTramitePaso.CONCLUIDO,
    StatusBandejaTramitePaso.ERROR,
  ]
  @OnEvent(RUN_MOTOR)
  async procesarNodo(
    idNodo: string,
    tramiteCertificacion: TramiteCertificacion,
    esReintento?: boolean
  ) {
    let respuesta = false

    const nodo = await this.nodoService.obtenerNodoConfiguracion(idNodo)
    if (!nodo) {
      throw new PreconditionFailedException(
        'no se encontro la configuracion del nodo'
      )
    }

    const motorStrategia = this.motorFactory.obtenerEstrategiaMotor(nodo.tipo)

    const tramitePaso = await this.procesarCreacionDePaso(
      nodo,
      tramiteCertificacion,
      motorStrategia,
      esReintento
    )

    await this.tramiteCertificacionRepository.actualizar(
      tramiteCertificacion.id,
      { idTramitePasoActual: tramitePaso.newPaso.id },
      USUARIO_SISTEMA
    )

    const esTest = tramiteCertificacion.tipo === TramiteCertificacionTipo.TEST
    const op = async (transaccion: EntityManager) => {
      return esTest
        ? await motorStrategia.ejecutarNodoTest(
            tramitePaso.newPaso.id,
            nodo,
            tramiteCertificacion,
            transaccion,
            tramitePaso.idPasoProcesado
          )
        : await motorStrategia.ejecutarNodo(
            tramitePaso.newPaso.id,
            nodo,
            tramiteCertificacion,
            transaccion,
            tramitePaso.idPasoProcesado
          )
    }

    respuesta = await this.tremitePasoRepository.runTransaction(op)

    await this.socketService.refreshTramiteCertificacion(
      tramiteCertificacion.id
    )

    const NodosAvance = [
      ...nodosTipoAutomaticos,
      ...(esTest ? [NodoTipo.PPE] : []),
    ]

    if (NodosAvance.includes(nodo.tipo) && respuesta) {
      const conexiones = await this.conexionService.obtenerConexionesDeUnNodo(
        nodo.id
      )

      if (!conexiones.length) {
        this.logger.info('No existe conexiones de salida')
        return
      }

      const idNodoSiguiente = await motorStrategia.obtenerIdNodoSiguiente(
        conexiones,
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante,
          idTramitePaso: tramitePaso.newPaso.id,
          nodo,
        }
      )

      if (!idNodoSiguiente) {
        this.logger.info('No existe nodo siguiente')
        return
      }

      this.eventEmitter.emit(RUN_MOTOR, idNodoSiguiente, tramiteCertificacion)
    }
  }

  async procesarCreacionDePaso(
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    motorStrategia: NodoMotor,
    esReintento?: boolean,
    transaccion?: EntityManager
  ) {
    const pasoTramite =
      await this.tramitePasoService.obtenerPasoPorIdCertificacionYIdNodo(
        nodo.id,
        tramiteCertificacion.id,
        transaccion
      )

    //Si no existe el trámite paso lo creamos
    if (!pasoTramite) {
      const newPasoTramite = await motorStrategia.crearTramitePaso(
        nodo.id,
        tramiteCertificacion.id,
        transaccion,
        esReintento
      )
      return { newPaso: newPasoTramite, idPasoProcesado: undefined }
    }

    //Si encuentra un paso y su estado bandeja esta en concluido error significa que esta volviendo
    if (this.EstadosDeReinicio.includes(pasoTramite.estadoBandeja)) {
      this.logger.info(
        `---------------Volviendo a Pasar por Un Nodo ${pasoTramite.estadoBandeja} - Procesado -----------`
      )
      //Si esta concluido o erróneo lo inactivamos y creamos otro nuevo paso
      await this.tramitePasoService.actualizar(
        pasoTramite.id,
        {
          estado: TramitePasoEstado.INACTIVO,
          esReintento: esReintento,
        },
        USUARIO_SISTEMA,
        transaccion
      )
      const newPasoTramite = await motorStrategia.crearTramitePaso(
        nodo.id,
        tramiteCertificacion.id,
        transaccion,
        esReintento,
        pasoTramite.id //id del tramite paso que estamos pisando
      )
      return { newPaso: newPasoTramite, idPasoProcesado: pasoTramite.id }
    }

    return { newPaso: pasoTramite, idPasoProcesado: undefined }
  }

  /**
   * fuerza la respuesta de un paso para almacenar lo en su tabla detalle respectivo definida en la strategia por el tipo de nodo.
   * inactiva el paso con error y crea otro con la información proporcionada en el body. y avanza al nodo siguiente.
   * Nota: nodos permitidos para forzar son IOP, TAREA, MENSAJERÍA.
   * Nota: En el registro de pasos tramite en caso de forzado siempre abra dos pasos con la acción forzado uno inactivo y otro activo
   *
   * @param tramitePaso - tramite paso a forzar.
   * @param tramiteCertificacion - información del tramite Certificacion.
   * @param body - Detalle que se almacenara en las tablas dependiendo al tipo de nodo.
   * @param session - Session del usuario que esta forzando un determinado paso.
   *
   * @returns Una promesa con valor booleano que indica que se ejecuto todo bien.
   */
  async forzarPaso(
    tramitePaso: TramitePaso,
    tramiteCertificacion: TramiteCertificacion,
    body: any,
    session: SesionDto
  ) {
    const arrayNodoPermitidosAForzar = [
      NodoTipo.IOP,
      NodoTipo.IOP_CIFRADO,
      NodoTipo.MENSAJERIA,
      NodoTipo.TAREA,
    ]
    const nodo = await this.nodoService.obtenerNodoConfiguracion(
      tramitePaso.idNodo
    )
    if (!nodo) {
      throw new PreconditionFailedException(
        'No se encontró la configuración del nodo'
      )
    }
    if (!arrayNodoPermitidosAForzar.includes(nodo.tipo)) {
      throw new NotFoundException(
        'El paso actual no esta habilitado para derivar'
      )
    }
    if (tramitePaso.estadoBandeja !== StatusBandejaTramitePaso.ERROR) {
      throw new NotFoundException('Solo se pueden forzar los pasos errados')
    }

    const motorStrategia = this.motorFactory.obtenerEstrategiaMotor(nodo.tipo)
    const op = async (transaccion: EntityManager) => {
      if (tramitePaso.id !== tramiteCertificacion.idTramitePasoActual) {
        throw new NotFoundException('El trámite no esta en ese paso')
      }
      //Inactivamos el paso que esta mal y registramos en bitácora
      await this.tramitePasoService.actualizar(
        tramitePaso.id,
        {
          accion: ACCION_EXTRA.FORZAR,
          estado: TramitePasoEstado.INACTIVO,
        },
        session.usuarioAuditoria,
        transaccion
      )
      await this.bitacoraService.crear(
        {
          estadoPaso: 'FORZAR PASO',
          idTramitePaso: tramitePaso.id,
        },
        session.usuarioAuditoria,
        transaccion
      )

      //creamos un nuevo paso
      const newTramitePaso = await motorStrategia.crearTramitePaso(
        nodo.id,
        tramiteCertificacion.id,
        transaccion,
        undefined,
        tramitePaso.id //id tramite paso que estamos pisando
      )
      //ejecutamos la estrategia en su método forzarEjecucion
      const continuar = await motorStrategia.forzarEjecucion(
        newTramitePaso.id,
        nodo,
        tramiteCertificacion,
        body,
        session,
        transaccion
      )

      await this.tramiteCertificacionRepository.actualizar(
        tramiteCertificacion.id,
        { idTramitePasoActual: newTramitePaso.id },
        USUARIO_SISTEMA,
        transaccion
      )

      return { tramitePaso: newTramitePaso, continuar: continuar }
    }

    const response = await this.tremitePasoRepository.runTransaction(op)

    if (
      response.tramitePaso &&
      response.continuar &&
      nodosTipoAutomaticos.includes(nodo.tipo)
    ) {
      await this.socketService.refreshTramiteCertificacion(
        tramiteCertificacion.id
      )

      const conexiones = await this.conexionService.obtenerConexionesDeUnNodo(
        nodo.id
      )

      if (!conexiones.length) {
        this.logger.info('No existe conexiones de salida')
        return
      }

      const idNodoSiguiente = await motorStrategia.obtenerIdNodoSiguiente(
        conexiones,
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante,
          idTramitePaso: response.tramitePaso.id,
          nodo,
        }
      )

      if (!idNodoSiguiente) {
        this.logger.info('No existe nodo siguiente')
        return
      }

      this.eventEmitter.emit(RUN_MOTOR, idNodoSiguiente, tramiteCertificacion)
    }
    return response.tramitePaso
  }

  /**
   * Concluye un paso asi este tenga error, lo marca en acción con derivar y avanza al nodo siguiente proporcionado.
   * Nota: nodos permitidos para derivar son DECISION, PAGO, MENSAJERÍA.
   *
   * @param idTramitePaso - Identificador del trámite de Paso a derivar.
   * @param idNodoDestino - id del nodo destino(nodo siguiente).
   * @param tramiteCertificacion - información del tramite Certificacion.
   * @param transaccion - (Opcional) Instancia de `EntityManager` para manejar la transacción.
   *
   * @returns Una promesa con valor booleano que indica que se ejecuto todo bien.
   */
  async DerivarPaso(
    idTramitePaso: string,
    idNodoDestino: string,
    tramiteCertificacion: TramiteCertificacion,
    session: SesionDto
  ) {
    const nodosPermitidosParaDerivar = [
      NodoTipo.DECISION,
      NodoTipo.PPE,
      NodoTipo.MENSAJERIA,
    ]
    // Lógica para hacer pasar de un paso a otro
    const op = async (transaccion: EntityManager) => {
      const pasoActual = tramiteCertificacion.tramitePasoActual
      if (!nodosPermitidosParaDerivar.includes(pasoActual.nodo.tipo)) {
        throw new NotFoundException(
          'El paso actual no esta habilitado para derivar'
        )
      }
      if (pasoActual.id !== idTramitePaso) {
        throw new NotFoundException('El trámite no esta en ese paso')
      }

      if (pasoActual.estadoBandeja !== StatusBandejaTramitePaso.ERROR) {
        throw new NotFoundException('El paso actual no tiene errores')
      }
      const destionosDelPaso = await this.conexionService.obtenerNodosDestino(
        pasoActual.nodo.id,
        transaccion
      )
      if (!destionosDelPaso.find((nodo) => nodo.id === idNodoDestino)) {
        throw new NotFoundException(
          'El destino no es válido para el paso actual'
        )
      }
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          accion: ACCION_EXTRA.DERIVAR, //se pone con accion derivar para ubicarnos que esta paso a sido saltado o forzado
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        },
        session.usuarioAuditoria,
        transaccion
      )
      await this.bitacoraService.crear(
        { estadoPaso: 'PASO DERIVADO', idTramitePaso: idTramitePaso },
        session.usuarioAuditoria,
        transaccion
      )
      return true
    }

    const derivar = await this.tremitePasoRepository.runTransaction(op)
    if (derivar) {
      this.eventEmitter.emit(RUN_MOTOR, idNodoDestino, tramiteCertificacion)
    }
    return derivar
  }

  async notificacionAsincrona(
    tramiteCertificacion: any,
    idTramitePaso: string,
    bodyNotificacion: any
  ) {
    const tramitePaso =
      await this.tramitePasoService.obtenerPasoNodo(idTramitePaso)

    if (tramitePaso.estadoEditable !== EstadoIop.PETICION_NOTIFICACION) {
      throw new PreconditionFailedException(
        'El paso no se encuentra en pendiente de notificación'
      )
    }

    const notificacion = await this.tramiteNotificacionService.obtenerPorPaso(
      tramitePaso.id
    )

    await this.tramiteNotificacionService.actualizar(
      notificacion.id,
      { notificacion: bodyNotificacion },
      USUARIO_SISTEMA
    )

    const nodo = tramitePaso?.nodo
    let detalleEjecucion = {
      finalizado: false,
      estado: EstadoIop.NOTIFICACION_EN_CURSO,
      respuesta: {},
    }

    const op = async (transaccion: EntityManager) => {
      // Evaluar respuesta
      const peticion = await this.peticionService.obtenerPorId(
        nodo.idRecurso!,
        transaccion
      )

      let contexto
      try {
        contexto = await this.peticionService.evaluarNotificacion(
          bodyNotificacion,
          peticion
        )

        detalleEjecucion = {
          finalizado: true,
          estado: EstadoIop.NOTIFICACION_EXITOSA,
          respuesta: bodyNotificacion,
        }
      } catch (error) {
        detalleEjecucion = {
          finalizado: false,
          estado: EstadoIop.NOTIFICACION_FALLIDA,
          respuesta: {
            mensaje: error.message,
            nombre: error.name,
            stack: error.stack ?? undefined,
          },
        }
      }

      // Se guarda la evaluación de notificación
      const decisionDto: DecisionDto = {
        entrada: {
          contexto,
          evaluador: peticion.configuracion.notificacion.evaluador,
        },
        respuesta: detalleEjecucion,
        tipo: TipoEvaluacion.NOTIFICACION,
        idTramitePaso,
      }

      await this.decisionService.crear(
        decisionDto,
        USUARIO_SISTEMA,
        transaccion
      )

      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          estadoEditable: detalleEjecucion.estado,
          estadoBandeja: detalleEjecucion.finalizado
            ? StatusBandejaTramitePaso.CONCLUIDO
            : StatusBandejaTramitePaso.ERROR,
        },
        USUARIO_SISTEMA,
        transaccion
      )
    }

    await this.tremitePasoRepository.runTransaction(op)

    await this.socketService.refreshTramiteCertificacion(
      tramiteCertificacion.id
    )

    if (
      detalleEjecucion.finalizado &&
      nodosTipoAutomaticos.includes(nodo.tipo)
    ) {
      const conexiones = await this.conexionService.obtenerConexionesDeUnNodo(
        nodo.id
      )

      if (!conexiones.length) {
        this.logger.info('No existe conexiones de salida')
        return
      }
      const motorStrategia = this.motorFactory.obtenerEstrategiaMotor(nodo.tipo)
      const idNodoSiguiente = await motorStrategia.obtenerIdNodoSiguiente(
        conexiones,
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante,
          idTramitePaso: tramitePaso.id,
          nodo,
        }
      )

      if (!idNodoSiguiente) {
        this.logger.info('No existe nodo siguiente')
        return
      }

      this.eventEmitter.emit(RUN_MOTOR, idNodoSiguiente, tramiteCertificacion)
    }
  }

  async procesarInicio(
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion: EntityManager
  ) {
    const motorStrategia = this.motorFactory.obtenerEstrategiaMotor(nodo.tipo)

    const tramitePaso = await this.procesarCreacionDePaso(
      nodo,
      tramiteCertificacion,
      motorStrategia,
      undefined,
      transaccion
    )

    await this.tramiteCertificacionRepository.actualizar(
      tramiteCertificacion.id,
      { idTramitePasoActual: tramitePaso.newPaso.id },
      USUARIO_SISTEMA,
      transaccion
    )

    const esTest = tramiteCertificacion.tipo === TramiteCertificacionTipo.TEST

    if (esTest) {
      await motorStrategia.ejecutarNodoTest(
        tramitePaso.newPaso.id,
        nodo,
        tramiteCertificacion,
        transaccion,
        tramitePaso.idPasoProcesado
      )
    } else {
      await motorStrategia.ejecutarNodo(
        tramitePaso.newPaso.id,
        nodo,
        tramiteCertificacion,
        transaccion,
        tramitePaso.idPasoProcesado
      )
    }

    const NodosAvance = [
      ...nodosTipoAutomaticos,
      ...(esTest ? [NodoTipo.PPE] : []),
    ]

    if (NodosAvance.includes(nodo.tipo)) {
      const conexiones = await this.conexionService.obtenerConexionesDeUnNodo(
        nodo.id,
        transaccion
      )

      if (!conexiones.length) {
        this.logger.info('No existe conexiones de salida')
        return
      }

      const idNodoSiguiente = await motorStrategia.obtenerIdNodoSiguiente(
        conexiones,
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante,
          idTramitePaso: tramitePaso.newPaso.id,
          nodo,
        },
        transaccion
      )

      this.logger.info({ idNodoSiguiente })

      if (!idNodoSiguiente) {
        this.logger.info('No existe nodo siguiente')
        return
      }

      return {
        idNodoSiguiente,
        tramiteCertificacion,
      }
    }
  }
}
