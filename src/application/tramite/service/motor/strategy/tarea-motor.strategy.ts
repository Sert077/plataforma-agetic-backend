import { ConflictException, Injectable } from '@nestjs/common'
import { NodoMotor } from '../interface/motor.interface'
import { BaseService } from '@/common/base'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { EntityManager } from 'typeorm'
import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { TareaEntradaType } from '../../mapper/types/entradaNodos'
import {
  ConfiguracionTareaDto,
  ListaDto,
} from '@/application/flujo/dto/nodo-tarea.dto'
import { EstadoTarea } from '@/application/tramite/constants'
import { obtenerValoresObjeto } from '@/common/utils/mapper'
import { TipoEvaluacion } from '@/application/tramite/entity/decision.entity'
import { DecisionService } from '../../decision.service'
import { ConfigListaDto } from '@/application/flujo/dto/nodo-condicion.dto'
import { ACCION_EXTRA } from '../tramite-motor.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { DecisionDto } from '@/application/tramite/dto'
import dayjs from 'dayjs'
import { MapperService } from '../../mapper/mapper.service'

interface DetalleTareaDto {
  finalizado: boolean
  estado: EstadoTarea
  mensaje: string
  datos?: Record<string, any>
}

@Injectable()
export class TareaPasoStrategy extends BaseService implements NodoMotor {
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
        idTramiteCertificacion,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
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
    this.logger.info([
      '------------ Se Ejecutara Nodo Tarea Strategy ----------',
    ])
    const { id, idUsuarioSolicitante } = tramiteCertificacion

    const { contextoExterno, listasOrigen } =
      (await this.mapperService.obtenerDatosEntrada(
        id,
        nodo,
        { idUsuarioSolicitante },
        transaccion
      )) as TareaEntradaType

    const contexto = contextoExterno

    let detalleTarea: DetalleTareaDto = {
      finalizado: false,
      estado: EstadoTarea.TAREA_EN_CURSO,
      mensaje: 'Tarea en curso',
    }

    const { tratamiento, salidasDatos, lista } =
      nodo.configuracion as ConfiguracionTareaDto

    try {
      if (!(tratamiento || salidasDatos || lista)) {
        throw new ConflictException('No se proporcionaron datos para el nodo.')
      }

      const datosTratados = tratamiento
        ? this.evaluadorExpresionService.tratarDatos(tratamiento, contexto)
        : {}

      const datosCondicionales = salidasDatos
        ? this.evaluadorExpresionService.evaluarSalidaDatos(
            salidasDatos,
            contexto
          )
        : {}

      const datosLista = lista
        ? this.evaluarListas(listasOrigen, lista, contexto)
        : {}

      const datosSalida = {
        ...datosTratados,
        ...datosCondicionales,
        ...datosLista,
      }

      detalleTarea = {
        finalizado: true,
        estado: EstadoTarea.TAREA_EXITOSA,
        mensaje: 'Tareas procesadas con éxito',
        datos: datosSalida,
      }
    } catch (error) {
      this.logger.error('Falló al ejecutar el nodo tarea', error)
      detalleTarea = {
        finalizado: false,
        estado: EstadoTarea.TAREA_FALLIDA,
        mensaje: error.message,
      }
    }

    const decisionDto: DecisionDto = {
      entrada: {
        contexto,
        listas: listasOrigen,
        configuracion: nodo.configuracion,
      },
      respuesta: detalleTarea,
      tipo: TipoEvaluacion.DATOS_SALIDA,
      idTramitePaso: idTramitePaso,
    }

    await this.decisionService.crear(decisionDto, USUARIO_SISTEMA, transaccion)

    await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        estadoEditable: detalleTarea.estado,
        estadoBandeja: detalleTarea.finalizado
          ? StatusBandejaTramitePaso.CONCLUIDO
          : StatusBandejaTramitePaso.ERROR,
      },
      USUARIO_SISTEMA,
      transaccion
    )

    return detalleTarea.finalizado
  }

  async obtenerIdNodoSiguiente(conexiones: Conexion[]): Promise<string> {
    return await Promise.resolve(conexiones[0].destino)
  }

  private evaluarListas(
    listasOrigen: Record<string, any[]>,
    configListas: ListaDto[],
    contextoExterno: any
  ) {
    const resultadosEvaluacion = configListas.reduce(
      (acc, configLista) => {
        const rutaListaDestino = configLista.rutaListaDestino

        const listaFiltrada = this.evaluadorExpresionService.evaluarLista(
          {
            lista: listasOrigen[rutaListaDestino],
            operacion: configLista.operacion,
            expresion: configLista.expresion,
            formateoLista: configLista.listaFormato,
          } satisfies ConfigListaDto,
          contextoExterno
        )

        acc[rutaListaDestino] = listaFiltrada

        return acc
      },
      {} as Record<string, any[]>
    )

    return resultadosEvaluacion
  }

  //La estrategia de forzado para el nodo de tarea es mapera los datos de entrada y registrar la salida directamente la
  //salida es el body proporcionado.
  async forzarEjecucion(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: any,
    sesion: SesionDto,
    transaccion?: EntityManager
  ): Promise<boolean> {
    this.logger.info([
      'forzando nodo Tarea con los siguientes datos:',
      `IdTramitePaso: ${idTramitePaso}`,
      `nodo: ${nodo}`,
      `idTramiteCertificacion: ${tramiteCertificacion.id}`,
      `body: ${body}`,
    ])
    const { id, idUsuarioSolicitante } = tramiteCertificacion

    const { contextoExterno } = (await this.mapperService.obtenerDatosEntrada(
      id,
      nodo,
      { idUsuarioSolicitante },
      transaccion
    )) as TareaEntradaType

    const contexto = obtenerValoresObjeto(contextoExterno)

    const detalleTarea: DetalleTareaDto = {
      finalizado: true,
      estado: EstadoTarea.TAREA_FORZADA,
      mensaje: 'Tareas procesadas con éxito',
      datos: body,
    }

    const decisionDto: DecisionDto = {
      entrada: {
        contexto,
        configuracion: nodo.configuracion,
      },
      respuesta: detalleTarea,
      tipo: TipoEvaluacion.DATOS_SALIDA,
      idTramitePaso: idTramitePaso,
    }
    await this.decisionService.crear(decisionDto, USUARIO_SISTEMA, transaccion)

    await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        accion: ACCION_EXTRA.FORZAR,
        estadoEditable: detalleTarea.estado,
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
      },
      sesion.usuarioAuditoria,
      transaccion
    )

    return detalleTarea.finalizado
  }

  async ejecutarNodoTest(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion: EntityManager
  ): Promise<boolean> {
    this.logger.info(
      '-----------------------------------------------TEST NODO TAREA---------------------------'
    )
    return await this.ejecutarNodo(
      idTramitePaso,
      nodo,
      tramiteCertificacion,
      transaccion
    )
  }
}
