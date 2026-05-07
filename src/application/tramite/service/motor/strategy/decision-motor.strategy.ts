import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { EstadoDecision } from '@/application/tramite/constants'
import { TipoEvaluacion } from '@/application/tramite/entity/decision.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { BaseService } from '@/common/base'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { Messages } from '@/common/constants/response-messages'
import { Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { DecisionService } from '../../decision.service'
import { MapperService } from '../../mapper/mapper.service'
import { DecisionEntradaType } from '../../mapper/types/entradaNodos'
import { TramitePasoService } from '../../tramite-paso.service'
import { MetadataDto, NodoMotor } from '../interface/motor.interface'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { SesionDto } from '@/common/dto/sesion.dto'
import { DecisionDto } from '@/application/tramite/dto'
import dayjs from 'dayjs'

interface DetalleSalidaDto {
  finalizado: boolean
  estado: EstadoDecision
  mensaje: string
  datos?: Record<string, any>
  configuracion?: Record<string, any>
}

@Injectable()
export class DecisionPasoStrategy extends BaseService implements NodoMotor {
  constructor(
    private readonly mapperService: MapperService,
    private readonly evaluadorExpresionService: EvaluadorExpresionService,
    private readonly tramitePasoService: TramitePasoService,
    private readonly decisionService: DecisionService
  ) {
    super()
  }

  async crearTramitePaso(
    idNodo: string,
    idTramiteCertificacion: string,
    transaccion?: EntityManager,
    esReintento?: boolean,
    idPasoPisado?: string
  ): Promise<TramitePaso> {
    return await this.tramitePasoService.crear(
      {
        idNodo,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
        idTramiteCertificacion,
        esReintento,
        idPasoPisado,
        fechaInicioAtencion: dayjs().toDate(),
      },
      USUARIO_SISTEMA,
      transaccion
    )
  }

  async ejecutarNodo(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion
  ): Promise<boolean> {
    this.logger.info(['-------- Se Ejecutara Nodo Decision Strategy --------'])
    this.logger.info({
      idTramitePaso,
      idTramiteCertificacion: tramiteCertificacion.id,
      idnodo: nodo.id,
    })

    return await true
  }

  async obtenerIdNodoSiguiente(
    conexiones: Conexion[],
    metadata?: MetadataDto,
    transaccion?: EntityManager
  ): Promise<string> {
    const {
      idTramiteCertificacion,
      idUsuarioSolicitante,
      idTramitePaso,
      nodo,
    } = metadata!

    const entrada = (await this.mapperService.obtenerDatosEntrada(
      idTramiteCertificacion,
      nodo,
      { idUsuarioSolicitante },
      transaccion
    )) as DecisionEntradaType

    const contexto = entrada.contextoDecision
    const compuertas = nodo.configuracion.compuertas

    let detalleSalida: DetalleSalidaDto = {
      finalizado: false,
      estado: EstadoDecision.EVALUACION_EN_CURSO,
      mensaje: 'Evaluación en curso',
    }

    let idNodoSiguiente = ''

    try {
      const compuertaSalida = this.evaluadorExpresionService.evaluarCompuertas(
        contexto,
        compuertas
      )

      const conexionSalida = conexiones.find(
        (conexion) => conexion.destino === compuertaSalida.idNodo
      )

      if (!conexionSalida) {
        throw new Error(Messages.BAD_CONFIGURACION_COMPUERTA)
      }

      idNodoSiguiente = conexionSalida.destino

      detalleSalida = {
        finalizado: true,
        estado: EstadoDecision.EVALUACION_EXITOSA,
        mensaje: Messages.SUCCESS_EVALUATION,
        datos: compuertaSalida,
      }
    } catch (err) {
      this.logger.error('Falló al ejecutar el nodo decision', err)
      detalleSalida = {
        finalizado: false,
        estado: EstadoDecision.EVALUACION_FALLIDA,
        mensaje: err.message,
      }
    }

    const decisionDto: DecisionDto = {
      entrada: {
        contexto,
        compuertas,
      },
      respuesta: detalleSalida,
      tipo: TipoEvaluacion.COMPUERTA,
      idTramitePaso,
    }

    await this.decisionService.crear(decisionDto, USUARIO_SISTEMA, transaccion)

    await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        estadoEditable: detalleSalida.estado,
        estadoBandeja: detalleSalida.finalizado
          ? StatusBandejaTramitePaso.CONCLUIDO
          : StatusBandejaTramitePaso.ERROR,
      },
      USUARIO_SISTEMA,
      transaccion
    )

    return await Promise.resolve(idNodoSiguiente)
  }

  // eslint-disable-next-line require-await
  async forzarEjecucion(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: any,
    session: SesionDto,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    transaccion: EntityManager
  ): Promise<boolean> {
    this.logger.info([
      'forzando nodo Decision con los siguientes datos:',
      `IdTramitePaso: ${idTramitePaso}`,
      `nodo: ${nodo}`,
      `idTramiteCertificacion: ${tramiteCertificacion.id}`,
      `body: ${body}`,
      `session: ${session}`,
    ])
    throw new NotFoundException(Messages.PASO_NO_HABILITADO)
  }

  async ejecutarNodoTest(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion
  ): Promise<boolean> {
    this.logger.info(
      '-----------------------------------------------TEST NODO DECISION---------------------------'
    )
    return await this.ejecutarNodo(idTramitePaso, nodo, tramiteCertificacion)
  }
}
