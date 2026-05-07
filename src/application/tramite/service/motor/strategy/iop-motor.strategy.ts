import { ServicioDto } from '@/application/entidad/dtos'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import {
  EstadoIop,
  ListaBlancaDominios,
  TramiteCertificacionEstado,
} from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { BaseService } from '@/common/base'
import {
  CategoriaPeticion,
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { IOPDto } from '@/core/external-services/iop/iop.dto'
import { IOPService } from '@/core/external-services/iop/iop.service'
import {
  Injectable,
  PreconditionFailedException,
  ServiceUnavailableException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { MapperService } from '../../mapper/mapper.service'
import { IopEntradaType } from '../../mapper/types/entradaNodos'
import { TramitePasoService } from '../../tramite-paso.service'
import { NodoMotor } from '../interface/motor.interface'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { generarRutaDinamica } from '@/application/entidad/util/peticion'
import { ACCION_EXTRA } from '../tramite-motor.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { mapearDatos } from '@/common/utils/mapper'
import { TramiteNotificacionService } from '../../tramite-notificacion.service'
import { NotificacionService } from '@/application/tramite/notificacion/notificacion.service'
import { TipoEvaluacion } from '@/application/tramite/entity/decision.entity'
import { DecisionService } from '../../decision.service'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import {
  DecisionDto,
  ForzarPasoIopNotificacion,
} from '@/application/tramite/dto'
import dayjs from 'dayjs'

@Injectable()
export class IOPPasoStrategy extends BaseService implements NodoMotor {
  constructor(
    private readonly tramitePasoService: TramitePasoService,
    private readonly peticionService: PeticionService,
    private readonly iopService: IOPService,
    private readonly mapperService: MapperService,
    private readonly tramiteNotificacionService: TramiteNotificacionService,
    private readonly notificacionService: NotificacionService,
    private readonly decisionService: DecisionService,
    private readonly tramiteCertificacionRepository: TramiteCertificacionRepository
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
        idNodo: idNodo,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        idTramiteCertificacion: idTramiteCertificacion,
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
  ) {
    this.logger.info(['------------ Se Ejecutara Nodo IOP Strategy ----------'])
    const { id, idUsuarioSolicitante } = tramiteCertificacion

    const datosEntrada = (await this.mapperService.obtenerDatosEntrada(
      id,
      nodo,
      { idUsuarioSolicitante },
      transaccion
    )) as IopEntradaType

    const peticion = await this.peticionService.obtenerPorId(
      nodo.idRecurso!,
      transaccion
    )

    const esNotificacion = peticion.categoria === CategoriaPeticion.NOTIFICACION
    const esServicioInterno = peticion.tipo === 'INTERNO'

    const url = `${peticion.urlBase}${peticion.urlRecurso ?? ''}`

    const expiracion =
      peticion.configuracion?.notificacion?.tiempoEsperaDias ?? 0
    const tokenNotificacion = await this.notificacionService.generarToken(
      {
        idTramiteCertificacion: tramiteCertificacion.id,
        idTramitePaso,
      },
      expiracion
    )

    const servicio: ServicioDto = {
      codigo: peticion.codigo,
      encabezados: peticion.encabezados,
      url,
      metodo: peticion.metodo,
      parametros: datosEntrada.parametros,
      parametrosRuta: datosEntrada.parametrosRuta,
      body: esNotificacion
        ? { ...datosEntrada.body, tokenNotificacion }
        : datosEntrada.body,
    }

    let detalleEjecucion = {
      finalizado: false,
      estado: EstadoIop.PETICION_EN_CURSO,
      respuesta: {},
    }

    try {
      const respuesta = await this.peticionService.ejecutarServicio(
        peticion.idEntidad,
        servicio,
        transaccion
      )

      if (
        !esServicioInterno &&
        (peticion.categoria === CategoriaPeticion.RECUPERACION ||
          esNotificacion) &&
        peticion.configuracion?.evaluarRespuesta
      ) {
        this.peticionService.evaluarRespuesta(respuesta, peticion)
      }

      detalleEjecucion = {
        finalizado: true,
        estado: esNotificacion
          ? EstadoIop.PETICION_NOTIFICACION
          : EstadoIop.PETICION_EXITOSA,
        respuesta,
      }
    } catch (error) {
      this.logger.error('Falló al ejecutar el nodo IOP', error)
      const estadoError =
        error instanceof ServiceUnavailableException
          ? EstadoIop.SERVICIO_NO_DISPONIBLE
          : EstadoIop.PETICION_FALLIDA

      detalleEjecucion = {
        finalizado: false,
        estado: estadoError,
        respuesta: {
          mensaje: error.message,
          nombre: error.name,
          stack: error.stack ?? undefined,
        },
      }
    }

    const iopDto: IOPDto = {
      servicio: peticion.titulo,
      endpoint: generarRutaDinamica(datosEntrada.parametrosRuta, url),
      entrada: datosEntrada,
      respuesta: detalleEjecucion.respuesta,
      idTramitePaso: idTramitePaso,
    }

    await this.iopService.crear(iopDto, USUARIO_SISTEMA, transaccion)

    let redireccion
    if (esNotificacion && peticion.configuracion?.urlRedireccion) {
      const mapeoRedireccion = peticion.configuracion?.urlRedireccion
      redireccion = mapearDatos(detalleEjecucion.respuesta, [mapeoRedireccion])
      this.logger.info({ redireccion })

      // VERIFICAMOS QUE EL DOMINIO RECIBIDO EN LA URL REDIRECCIÓN ESTE EN LA LISTA BLANCA
      const dominioDisponible = ListaBlancaDominios.find((dominio) =>
        redireccion?.urlRedireccion?.includes(dominio)
      )

      // CREANDO NOTIFICACION DE ESPERA
      const notificacionDto = {
        urlRedireccion: dominioDisponible
          ? redireccion?.urlRedireccion
          : 'BLOQUEADO',
        tiempoEspera:
          peticion.configuracion?.notificacion?.tiempoEsperaDias ?? 0,
        idTramitePaso,
      }
      await this.tramiteNotificacionService.crear(
        notificacionDto,
        USUARIO_SISTEMA,
        transaccion
      )
    }

    const estadoBandeja = esNotificacion
      ? StatusBandejaTramitePaso.EN_CURSO
      : StatusBandejaTramitePaso.CONCLUIDO

    await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        estadoEditable: detalleEjecucion.estado,
        estadoBandeja: detalleEjecucion.finalizado
          ? estadoBandeja
          : StatusBandejaTramitePaso.ERROR,
      },
      USUARIO_SISTEMA,
      transaccion
    )

    if (tramiteCertificacion.estado === TramiteCertificacionEstado.BORRADOR) {
      await this.tramiteCertificacionRepository.actualizar(
        tramiteCertificacion.id,
        { estado: TramiteCertificacionEstado.ACTIVO },
        USUARIO_SISTEMA,
        transaccion
      )
    }

    return esNotificacion ? false : detalleEjecucion.finalizado
  }

  async obtenerIdNodoSiguiente(conexiones: Conexion[]) {
    return await Promise.resolve(conexiones[0].destino)
  }

  async forzarEjecucion(
    idNewTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: ForzarPasoIopNotificacion,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    session: SesionDto,
    transaccion?: EntityManager
  ): Promise<boolean> {
    this.logger.info([
      'forzando nodo IOP con los siguientes datos:',
      `IdTramitePaso: ${idNewTramitePaso}`,
      `nodo: ${nodo}`,
      `idTramiteCertificacion: ${tramiteCertificacion.id}`,
      `body: ${body}`,
    ])
    const peticion = await this.peticionService.obtenerPorId(
      nodo.idRecurso!,
      transaccion
    )
    const arrayEstadosErrorNotificacion = [
      EstadoIop.NOTIFICACION_FALLIDA,
      EstadoIop.NOTIFICACION_EXPIRADA,
    ]
    const idPasoErrado = tramiteCertificacion.tramitePasoActual.id
    const esNotificacion = peticion.categoria === CategoriaPeticion.NOTIFICACION
    const estadoTramitePasoErrado =
      tramiteCertificacion.tramitePasoActual.estadoEditable

    this.logger.info([
      '---------------------forzando Respuesta IOP-----------------------',
    ])
    if (
      (!esNotificacion ||
        (esNotificacion &&
          !arrayEstadosErrorNotificacion.includes(
            estadoTramitePasoErrado as EstadoIop
          ))) &&
      !body.respuestaPeticion
    ) {
      throw new PreconditionFailedException('No existe la respuesta petición')
    }

    const { id, idUsuarioSolicitante } = tramiteCertificacion

    const datosEntrada = (await this.mapperService.obtenerDatosEntrada(
      id,
      nodo,
      { idUsuarioSolicitante },
      transaccion
    )) as IopEntradaType
    const url = `${peticion.urlBase}${peticion.urlRecurso ?? ''}`

    //como el nodo iop ejecuta peticiones en el caso de forzar
    //no ejecutamos la peticion directamente almacenamos el body proporcionado
    const iopDto: IOPDto = {
      servicio: peticion.titulo,
      endpoint: generarRutaDinamica(datosEntrada.parametrosRuta, url),
      entrada: datosEntrada,
      respuesta: body.respuestaPeticion,
      idTramitePaso: idNewTramitePaso,
    }

    if (
      esNotificacion &&
      arrayEstadosErrorNotificacion.includes(
        estadoTramitePasoErrado as EstadoIop
      )
    ) {
      //si se cumple entonces en el nuevo paso recuperamos la respuesta de la primera peticion en iop
      const primeraRespuestaIOP = await this.iopService.obtenerPorIdTramitePaso(
        idPasoErrado,
        transaccion
      )
      iopDto.entrada = primeraRespuestaIOP.entrada
      iopDto.respuesta = primeraRespuestaIOP.respuesta
    }

    await this.iopService.crear(iopDto, USUARIO_SISTEMA, transaccion)

    if (esNotificacion) {
      if (!body.respuestaNotificacion) {
        throw new PreconditionFailedException(
          'No existe la respuesta notificación'
        )
      }
      this.logger.info([
        '---------------------forzando Notificacion-----------------------',
      ])
      const notificacionDto = {
        urlRedireccion: 'Forzado',
        tiempoEspera: peticion.configuracion?.tiempoEsperaDias ?? 0,
        idTramitePaso: idNewTramitePaso,
        notificacion: body.respuestaNotificacion,
      }
      await this.tramiteNotificacionService.crear(
        notificacionDto,
        USUARIO_SISTEMA,
        transaccion
      )
      let contexto
      try {
        contexto = await this.peticionService.evaluarNotificacion(
          body.respuestaNotificacion,
          peticion
        )
      } catch (error) {
        throw new PreconditionFailedException('Error al forzar paso', error)
      }
      const detalleEjecucion = {
        finalizado: true,
        estado: EstadoIop.PETICION_FORZADA,
        respuesta: body.respuestaNotificacion,
      }
      // Se guarda la evaluación de notificación
      const decisionDto: DecisionDto = {
        entrada: {
          contexto,
          evaluador: peticion.configuracion.notificacion.evaluador,
        },
        respuesta: detalleEjecucion,
        tipo: TipoEvaluacion.NOTIFICACION,
        idTramitePaso: idNewTramitePaso,
      }

      await this.decisionService.crear(
        decisionDto,
        session.usuarioAuditoria,
        transaccion
      )
    }

    await this.tramitePasoService.actualizar(
      idNewTramitePaso,
      {
        accion: ACCION_EXTRA.FORZAR,
        estadoEditable: EstadoIop.PETICION_FORZADA,
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
      },
      session.usuarioAuditoria,
      transaccion
    )
    return true
  }

  async ejecutarNodoTest(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion: EntityManager
  ): Promise<boolean> {
    this.logger.info(
      '-----------------------------------------------TEST NODO IOP---------------------------'
    )
    return await this.ejecutarNodo(
      idTramitePaso,
      nodo,
      tramiteCertificacion,
      transaccion
    )
  }
}
