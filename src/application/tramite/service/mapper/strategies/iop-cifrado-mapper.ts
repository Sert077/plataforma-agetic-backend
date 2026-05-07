import { Nodo } from '@/application/flujo/entity/nodo.entity'
import {
  mapearDatos,
  mapearDatosLista,
  obtenerCodigos,
} from '@/common/utils/mapper'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { EntityManager } from 'typeorm'
import { DataMapper } from '../../interfaces/data-mapper.interface'
import { Injectable } from '@nestjs/common'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { armarEstructuraYJson } from '@/application/tramite/util/EstructuraYJSON'
import { TramitePasoService } from '../../tramite-paso.service'
import { CategoriaPeticion } from '@/common/constants'
import { TramiteNotificacionService } from '../../tramite-notificacion.service'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { EstadoIop } from '@/application/tramite/constants'
import { DecisionService } from '../../decision.service'
import { Decision } from '@/application/tramite/entity/decision.entity'

@Injectable()
export class IopCifradoMapper implements DataMapper {
  constructor(
    private readonly iopService: IOPService,
    private readonly peticionService: PeticionService,
    private readonly tramitePasoService: TramitePasoService,
    private readonly tramiteNotificacionService: TramiteNotificacionService,
    private readonly decisionService: DecisionService
  ) {}

  obtenerCodigosOrigenes(nodo: Nodo) {
    const mapeoParams = nodo.configuracion?.mapeoParams ?? []
    const mapeoPathParams = nodo.configuracion?.mapeoPathParams ?? []
    const mapeoBody = nodo.configuracion?.mapeoBody ?? []
    const mapeoBodyListas = nodo.configuracion?.mapeoBodyListas ?? []

    const mapeoBodyList = mapeoBodyListas.map((mapeo) => ({
      origen: mapeo.rutaListaOrigen,
      estatico: false,
      destino: mapeo.rutaListaDestino,
    }))

    const mapeoConfig = [
      ...mapeoParams,
      ...mapeoPathParams,
      ...mapeoBody,
      ...mapeoBodyList,
    ]

    return obtenerCodigos(mapeoConfig)
  }

  obtenerDatosEntrada(nodo: Nodo, datosOrigenes: any) {
    const mapeoParams = nodo.configuracion?.mapeoParams ?? []
    const mapeoPathParams = nodo.configuracion?.mapeoPathParams ?? []
    const mapeoBody = nodo.configuracion?.mapeoBody ?? []
    const mapeoBodyListas = nodo.configuracion?.mapeoBodyListas ?? []

    const parametros = mapearDatos(datosOrigenes, mapeoParams)
    const parametrosRuta = mapearDatos(datosOrigenes, mapeoPathParams)
    const body = mapearDatos(datosOrigenes, mapeoBody)
    const bodyListas = mapeoBodyListas.reduce(
      (datosListas, mapeoListaConfig) => {
        const datos = mapearDatosLista(datosOrigenes, mapeoListaConfig)
        return { ...datosListas, ...datos }
      },
      {}
    )

    return Promise.resolve({
      parametros,
      parametrosRuta,
      body: { ...body, ...bodyListas },
    })
  }

  async obtenerDatosSalida(idPaso: string, transaccion?: EntityManager) {
    const { peticion } =
      await this.tramitePasoService.obtenerPasoNodoRecursoPeticion(
        idPaso,
        transaccion
      )

    if (peticion.categoria === CategoriaPeticion.NOTIFICACION) {
      const notificacion = await this.tramiteNotificacionService.obtenerPorPaso(
        idPaso,
        transaccion
      )
      return notificacion.notificacion
    } else if (peticion.categoria === CategoriaPeticion.RECUPERACION) {
      const iop = await this.iopService.obtenerPorIdTramitePaso(
        idPaso,
        transaccion
      )
      const isArray = Array.isArray(iop.respuesta)
      return isArray ? { respuesta: iop.respuesta } : iop.respuesta
    }
  }

  //Obtención de estructura para forzar un paso de tipo IOP
  async obtenerEstructuraSalida(
    tramitePaso: TramitePaso,
    nodo: Nodo,
    transaccion?: EntityManager
  ) {
    if (!nodo.idRecurso) {
      return null
    }
    const recurso = await this.peticionService.obtenerPorId(
      nodo.idRecurso,
      transaccion
    )

    const notificacionBody = recurso.configuracion?.notificacion?.body
    const arrayEstadosErrorNotificacion = [
      EstadoIop.NOTIFICACION_FALLIDA,
      EstadoIop.NOTIFICACION_EXPIRADA,
    ]
    if (
      recurso.categoria === CategoriaPeticion.NOTIFICACION &&
      notificacionBody
    ) {
      const respuestaEstructura: any[] = []
      if (
        !arrayEstadosErrorNotificacion.includes(
          tramitePaso.estadoEditable as EstadoIop
        )
      ) {
        respuestaEstructura.push({
          nombre: 'respuestaPeticion',
          campos: recurso.respuesta,
          tipo: 'object',
        })
      }
      respuestaEstructura.push({
        nombre: 'respuestaNotificacion',
        campos: notificacionBody,
        tipo: 'object',
      })

      return armarEstructuraYJson(respuestaEstructura)
    }

    const respuestaEstructura = [
      {
        nombre: 'respuestaPeticion',
        campos: recurso.respuesta,
        tipo: 'object',
      },
    ]
    return armarEstructuraYJson(respuestaEstructura)
  }

  async obtenerRespuestaError(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const tramitePaso = await this.tramitePasoService.obtenerInfoPasoPorId(
      idTramitePaso,
      transaccion
    )
    const Recurso = await this.peticionService.obtenerPorId(
      tramitePaso.nodo.idRecurso!,
      transaccion
    )
    const respuestaError = await this.iopService.optenerPorIdTramitePasoError(
      idTramitePaso,
      transaccion
    )
    let notificacion: null | Decision = null
    const esNotificacion = Recurso.categoria === CategoriaPeticion.NOTIFICACION
    if (esNotificacion) {
      notificacion = await this.decisionService.obtenerPorIdPaso(
        idTramitePaso,
        transaccion
      )
    }
    return {
      entrada: { entradaPeticion: respuestaError?.entrada },
      salida: {
        respuestaPeticion: respuestaError?.respuesta,
        ...(esNotificacion
          ? {
              respuestaNotificacion: notificacion
                ? notificacion.respuesta
                : null,
            }
          : {}),
      },
    }
  }

  async obtenerConfiguracionRecurso(nodo: Nodo, transaccion?: EntityManager) {
    if (!nodo.idRecurso) {
      return null
    }
    const recurso = await this.peticionService.obtenerPorId(
      nodo.idRecurso,
      transaccion
    )
    return recurso.configuracion
  }
}
