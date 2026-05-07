import {
  IopConfig,
  ServicioCifradoDto,
} from '@/application/entidad/dtos/peticion.dto'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { generarRutaDinamica } from '@/application/entidad/util/peticion'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import {
  EstadoIop,
  TramiteCertificacionEstado,
} from '@/application/tramite/constants'
import { ForzarPasoIopNotificacion } from '@/application/tramite/dto'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { BaseService } from '@/common/base'
import {
  CategoriaPeticion,
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { SesionDto } from '@/common/dto/sesion.dto'
import { IOPDto } from '@/core/external-services/iop/iop.dto'
import { IOPService } from '@/core/external-services/iop/iop.service'
import {
  forwardRef,
  Inject,
  Injectable,
  PreconditionFailedException,
  ServiceUnavailableException,
} from '@nestjs/common'
import dayjs from 'dayjs'
import { EntityManager } from 'typeorm'
import { MapperService } from '../../mapper/mapper.service'
import { IopEntradaType } from '../../mapper/types/entradaNodos'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { NodoMotor } from '../interface/motor.interface'
import { ACCION_EXTRA } from '../tramite-motor.service'

@Injectable()
export class IOPCifradoPasoStrategy extends BaseService implements NodoMotor {
  constructor(
    private readonly tramitePasoService: TramitePasoService,
    private readonly peticionService: PeticionService,
    private readonly iopService: IOPService,
    private readonly mapperService: MapperService,
    @Inject(forwardRef(() => TramiteCertificacionService))
    private readonly tramiteCertificacionService: TramiteCertificacionService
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
    this.logger.info(['--------- Ejecutando IOP v2 Strategy -------'])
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

    const iop = peticion.configuracion.iop as IopConfig
    const incluirDatosSolicitante = iop?.consultaDatosSolicitante

    const url = `${peticion.urlBase}${peticion.urlRecurso ?? ''}`

    const ref = await this.tramiteCertificacionService.obtenerRefTramite(
      tramiteCertificacion,
      incluirDatosSolicitante,
      idUsuarioSolicitante,
      transaccion
    )

    const servicio: ServicioCifradoDto = {
      codigo: peticion.codigo,
      url,
      metodo: peticion.metodo,
      encabezados: peticion.encabezados,
      parametros: datosEntrada.parametros,
      parametrosRuta: datosEntrada.parametrosRuta,
      body: datosEntrada.body,
      ref,
      llaves: {
        llavePublicaPublicador: iop.llavePublicaPublicador.value,
        llavePrivadaConsumidor: iop.llavePrivadaConsumidor.value,
      },
    }

    let detalleEjecucion = {
      finalizado: false,
      estado: EstadoIop.PETICION_EN_CURSO,
      respuesta: {},
    }

    try {
      const respuesta = await this.peticionService.ejecutarServicioCifrado(
        peticion.idEntidad,
        servicio,
        transaccion
      )

      if (
        peticion.categoria === CategoriaPeticion.RECUPERACION &&
        peticion.configuracion?.evaluarRespuesta
      ) {
        this.peticionService.evaluarRespuesta(respuesta, peticion)
      }

      detalleEjecucion = {
        finalizado: true,
        estado: EstadoIop.PETICION_EXITOSA,
        respuesta,
      }
    } catch (error) {
      this.logger.error('Falló al ejecutar el nodo IOP v2', error)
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
      entrada: { ...datosEntrada, ref },
      respuesta: detalleEjecucion.respuesta,
      idTramitePaso: idTramitePaso,
    }

    await this.iopService.crear(iopDto, USUARIO_SISTEMA, transaccion)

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

    if (tramiteCertificacion.estado === TramiteCertificacionEstado.BORRADOR) {
      await this.tramiteCertificacionService.actualizar(
        tramiteCertificacion.id,
        { estado: TramiteCertificacionEstado.ACTIVO },
        USUARIO_SISTEMA,
        transaccion
      )
    }

    return detalleEjecucion.finalizado
  }

  async obtenerIdNodoSiguiente(conexiones: Conexion[]) {
    return await Promise.resolve(conexiones[0].destino)
  }

  async forzarEjecucion(
    idNewTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: ForzarPasoIopNotificacion,
    session: SesionDto,
    transaccion?: EntityManager
  ): Promise<boolean> {
    this.logger.info(['---------- Forzando Respuesta IOP v2 -----------'])

    const { id, idUsuarioSolicitante } = tramiteCertificacion
    const { usuarioAuditoria } = session

    if (!body.respuestaPeticion) {
      throw new PreconditionFailedException('No existe la respuesta petición')
    }

    const peticion = await this.peticionService.obtenerPorId(
      nodo.idRecurso!,
      transaccion
    )

    const url = `${peticion.urlBase}${peticion.urlRecurso ?? ''}`

    const datosEntrada = (await this.mapperService.obtenerDatosEntrada(
      id,
      nodo,
      { idUsuarioSolicitante },
      transaccion
    )) as IopEntradaType

    const iopDto: IOPDto = {
      servicio: peticion.titulo,
      endpoint: generarRutaDinamica(datosEntrada.parametrosRuta, url),
      entrada: datosEntrada,
      respuesta: body.respuestaPeticion,
      idTramitePaso: idNewTramitePaso,
    }

    await this.iopService.crear(iopDto, USUARIO_SISTEMA, transaccion)

    await this.tramitePasoService.actualizar(
      idNewTramitePaso,
      {
        accion: ACCION_EXTRA.FORZAR,
        estadoEditable: EstadoIop.PETICION_FORZADA,
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
      },
      usuarioAuditoria,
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
    this.logger.info('------------ Ejecutando IOP v2 en modo test -----------')
    return await this.ejecutarNodo(
      idTramitePaso,
      nodo,
      tramiteCertificacion,
      transaccion
    )
  }
}
