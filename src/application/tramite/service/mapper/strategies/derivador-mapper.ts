import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { DecisionService } from '@/application/tramite/service/decision.service'
import { mapearDatos, obtenerCodigos } from '@/common/utils/mapper'
import { EntityManager } from 'typeorm'
import { DataMapper } from '../../interfaces/data-mapper.interface'
import { Injectable } from '@nestjs/common'

@Injectable()
export class DerivadorMapper implements DataMapper {
  constructor(private readonly decisionService: DecisionService) {}

  obtenerCodigosOrigenes(nodo: Nodo) {
    const mapeoConfig = nodo.configuracion?.mapeoConfig ?? []
    return obtenerCodigos(mapeoConfig)
  }

  obtenerDatosEntrada(nodo: Nodo, datosOrigenes: any) {
    const mapeoConfig = nodo.configuracion.mapeoConfig

    const contextoDerivacion = mapearDatos(datosOrigenes, mapeoConfig)

    return Promise.resolve({ contextoDerivacion })
  }

  async obtenerDatosSalida() {
    // NOTE: Nodo derivador no tiene datos de salida.
    return await Promise.resolve({})
  }

  async obtenerRespuestaError(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    // NOTE: Nodo derivador no tiene datos de salida.
    const decision = await this.decisionService.obtenerPorIdTramitePaso(
      idTramitePaso,
      transaccion
    )
    return {
      entrada: decision?.entrada,
      salida: decision?.respuesta,
    }
  }

  // eslint-disable-next-line require-await
  async obtenerEstructuraSalida() {
    return null
  }

  // eslint-disable-next-line require-await
  async obtenerConfiguracionRecurso() {
    return null
  }
}
