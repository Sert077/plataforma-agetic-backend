import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { mapearDatos, obtenerCodigos } from '@/common/utils/mapper'
import { DataMapper } from '../../interfaces/data-mapper.interface'
import { Injectable } from '@nestjs/common'

@Injectable()
export class PPEMapper implements DataMapper {
  constructor() {}

  obtenerCodigosOrigenes(nodo: Nodo) {
    const mapeoPrecios = nodo.configuracion.productos.map((producto) => ({
      origen: producto.precio,
      destino: producto.codigo,
      estatico: !producto.dinamico,
    }))

    const mapeoConfig = [...mapeoPrecios]

    return obtenerCodigos(mapeoConfig)
  }

  obtenerDatosEntrada(nodo: Nodo, datosOrigenes: any) {
    const mapeoPrecios = nodo.configuracion.productos.map((producto) => ({
      origen: producto.precio,
      destino: producto.codigo,
      estatico: !producto.dinamico,
    }))

    const precios = mapearDatos(datosOrigenes, mapeoPrecios)

    return Promise.resolve({
      precios,
    })
  }

  async obtenerDatosSalida() {
    return await Promise.resolve({})
  }

  // eslint-disable-next-line require-await
  async obtenerRespuestaError() {
    return {
      entrada: {},
      salida: {},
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
