import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import {
  EstadoDerivador,
  TramiteCertificacionTipo,
} from '@/application/tramite/constants'
import { DecisionDto } from '@/application/tramite/dto/decision.dto'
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
import { SesionDto } from '@/common/dto/sesion.dto'
import { Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { DecisionService } from '../../decision.service'
import { MapperService } from '../../mapper/mapper.service'
import { DerivadorEntradaType } from '../../mapper/types/entradaNodos'
import { TramitePasoService } from '../../tramite-paso.service'
import { NodoMotor } from '../interface/motor.interface'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'
import dayjs from 'dayjs'

interface DetalleDerivacionDto {
  finalizado: boolean
  estado: EstadoDerivador
  mensaje: string
  datos?: Record<string, any>
  configuracion?: Record<string, any>
}

@Injectable()
export class DerivadorPasoStrategy extends BaseService implements NodoMotor {
  constructor(
    private readonly mapperService: MapperService,
    private readonly evaluadorExpresionService: EvaluadorExpresionService,
    private readonly tramitePasoService: TramitePasoService,
    private readonly decisionService: DecisionService,
    private readonly asignacionAgenciaService: AsignacionAgenciaService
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
    tramiteCertificacion: TramiteCertificacion,
    transaccion?: EntityManager
  ): Promise<boolean> {
    this.logger.info(['-------- Se Ejecutara Nodo Derivador Strategy --------'])
    this.logger.info({
      idTramitePaso,
      idTramiteCertificacion: tramiteCertificacion.id,
      idnodo: nodo.id,
    })

    const { id: idTramiteCertificacion, idUsuarioSolicitante } =
      tramiteCertificacion

    const entrada = (await this.mapperService.obtenerDatosEntrada(
      idTramiteCertificacion,
      nodo,
      { idUsuarioSolicitante },
      transaccion
    )) as DerivadorEntradaType

    const contexto = entrada.contextoDerivacion
    const rutas = nodo.configuracion.rutas

    let detalleDerivacion: DetalleDerivacionDto = {
      finalizado: false,
      estado: EstadoDerivador.DERIVACION_EN_CURSO,
      mensaje: 'Derivación en curso',
    }

    try {
      const rutaSalida = this.evaluadorExpresionService.evaluarRutas(
        rutas,
        contexto
      )

      const esProd =
        tramiteCertificacion.tipo === TramiteCertificacionTipo.PRODUCCION

      if (rutaSalida && esProd) {
        await this.asignacionAgenciaService.asignar(
          {
            idTramiteCertificacion,
            idAgencias: rutaSalida.idAgencias,
          },
          USUARIO_SISTEMA,
          transaccion
        )
      }

      detalleDerivacion = {
        finalizado: true,
        estado: EstadoDerivador.DERIVACION_EXITOSA,
        mensaje: rutaSalida ? Messages.SUCCESS_ROUTE : Messages.NOT_FOUND_ROUTE,
        datos: rutaSalida ? rutaSalida : {},
      }
    } catch (err) {
      this.logger.error('Falló al ejecutar el nodo derivador', err)
      detalleDerivacion = {
        finalizado: false,
        estado: EstadoDerivador.DERIVACION_FALLIDA,
        mensaje: err.message,
      }
    }

    const decisionDto: DecisionDto = {
      entrada: {
        contexto,
        rutas,
      },
      respuesta: detalleDerivacion,
      tipo: TipoEvaluacion.DERIVACION,
      idTramitePaso,
    }

    await this.decisionService.crear(decisionDto, USUARIO_SISTEMA, transaccion)

    await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        estadoEditable: detalleDerivacion.estado,
        estadoBandeja: detalleDerivacion.finalizado
          ? StatusBandejaTramitePaso.CONCLUIDO
          : StatusBandejaTramitePaso.ERROR,
      },
      USUARIO_SISTEMA,
      transaccion
    )

    return detalleDerivacion.finalizado
  }

  async obtenerIdNodoSiguiente(conexiones: Conexion[]) {
    return await Promise.resolve(conexiones[0].destino)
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
      'forzando nodo Derivador con los siguientes datos:',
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
      '-----------------------------------------------TEST NODO DERIVADOR---------------------------'
    )
    //TODO: Para pruebas derivar siempre a la agencia central, es decir, no derivar a nadie y solo dejar pasar
    return await this.ejecutarNodo(idTramitePaso, nodo, tramiteCertificacion)
  }
}
