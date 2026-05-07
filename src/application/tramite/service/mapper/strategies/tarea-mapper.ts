import { Nodo } from '@/application/flujo/entity/nodo.entity'
import {
  mapearDatos,
  obtenerCodigos,
  obtenerDatosLista,
} from '@/common/utils/mapper'
import { EntityManager } from 'typeorm'
import { DataMapper } from '../../interfaces/data-mapper.interface'
import { Injectable } from '@nestjs/common'
import { DecisionService } from '../../decision.service'
import { ListaDto } from '@/application/flujo/dto/nodo-tarea.dto'
import { armarEstructuraYJson } from '@/application/tramite/util/EstructuraYJSON'
import { obtenerCamposNodoTarea } from '@/application/flujo/util/nodo-tarea.helper'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'

@Injectable()
export class TareaMapper implements DataMapper {
  constructor(private readonly decisionService: DecisionService) {}

  obtenerCodigosOrigenes(nodo: Nodo) {
    const mapeoCamposConfig = nodo.configuracion?.mapeoConfig ?? []

    const mapeoListasConfig =
      nodo.configuracion?.lista?.map((config) => ({
        origen: config.rutaListaOrigen,
        estatico: false,
        destino: config.rutaListaDestino,
      })) ?? []

    const mapeoConfig = [...mapeoCamposConfig, ...mapeoListasConfig]

    return obtenerCodigos(mapeoConfig)
  }

  obtenerDatosEntrada(nodo: Nodo, datosOrigenes: any) {
    const mapeoConfigExterno = nodo.configuracion.mapeoConfig
    const datosCamposExternos = mapearDatos(datosOrigenes, mapeoConfigExterno)

    const listas: ListaDto[] = nodo.configuracion?.lista ?? []

    const listasOrigen = listas.reduce(
      (acc, configLista) => {
        const rutaListaOrigen = configLista.rutaListaOrigen
        const lista = obtenerDatosLista(datosOrigenes, rutaListaOrigen)
        acc[configLista.rutaListaDestino] = lista
        return acc
      },
      {} as Record<string, any[]>
    )

    return Promise.resolve({
      contextoExterno: datosCamposExternos,
      listasOrigen: listasOrigen,
    })
  }

  async obtenerDatosSalida(idPaso: string, transaccion?: EntityManager) {
    const tarea = await this.decisionService.obtenerPorIdTramitePaso(
      idPaso,
      transaccion
    )
    return tarea.respuesta?.datos ?? {}
  }

  // eslint-disable-next-line require-await
  async obtenerEstructuraSalida(tramitePaso: TramitePaso, nodo: Nodo) {
    if (!nodo.configuracion) {
      return null
    } else {
      return armarEstructuraYJson(obtenerCamposNodoTarea(nodo.configuracion))
    }
  }

  async obtenerRespuestaError(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const respuestaError = await this.decisionService.obtenerPorIdTramitePaso(
      idTramitePaso,
      transaccion
    )
    return {
      entrada: respuestaError?.entrada,
      salida: respuestaError?.respuesta,
    }
  }
  // eslint-disable-next-line require-await
  async obtenerConfiguracionRecurso() {
    return null
  }
}
