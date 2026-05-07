import { Nodo } from '@/application/flujo/entity/nodo.entity'
import {
  formatearContexto,
  mapearDatos,
  obtenerCodigos,
} from '@/common/utils/mapper'
import { DataMapper } from '../../interfaces/data-mapper.interface'
import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { armarEstructuraYJson } from '@/application/tramite/util/EstructuraYJSON'

@Injectable()
export class MensajeriaMapper implements DataMapper {
  constructor(private readonly IOPService: IOPService) {}
  obtenerCodigosOrigenes(nodo: Nodo) {
    const mapeoContexto = nodo.configuracion.mapeoConfig
    const mapeoDestinatario = nodo.configuracion.mensaje.destinatario

    const mapeoConfig = [...mapeoContexto, mapeoDestinatario]

    return obtenerCodigos(mapeoConfig)
  }

  obtenerDatosEntrada(nodo: Nodo, datosOrigenes: any) {
    const mapeoContexto = nodo.configuracion.mapeoConfig
    const mapeoDestinatario = nodo.configuracion.mensaje.destinatario

    const contextoCuerpo = mapearDatos(datosOrigenes, mapeoContexto, 'label')
    const destinatario = mapearDatos(
      datosOrigenes,
      [mapeoDestinatario],
      'label'
    ) as {
      correo: string
    }

    return Promise.resolve({
      correoDestinatario: destinatario.correo,
      contextoCuerpo: formatearContexto(contextoCuerpo),
    })
  }

  async obtenerDatosSalida() {
    // Nodo mensajería no tiene datos de salida.
    return await Promise.resolve({})
  }

  // eslint-disable-next-line require-await
  async obtenerEstructuraSalida() {
    //por el momento para forzar un nodo de notificación necesitamos enviar el correo
    const estructura = {
      nombre: 'correo',
      tipo: 'string',
    }

    return armarEstructuraYJson(estructura)
  }
  async obtenerRespuestaError(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const respuestaError = await this.IOPService.optenerPorIdTramitePasoError(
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
