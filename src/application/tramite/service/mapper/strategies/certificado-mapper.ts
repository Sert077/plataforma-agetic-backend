import { Nodo } from '@/application/flujo/entity/nodo.entity'
import {
  formatearContexto,
  mapearDatos,
  mapearDatosLista,
  obtenerCodigos,
  obtenerMapeoConfigSesion,
} from '@/common/utils/mapper'
import { FormDetalleType } from '../types/entradaNodos'
import { DataMapper } from '../../interfaces/data-mapper.interface'
import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'

@Injectable()
export class CertificadoMapper implements DataMapper {
  constructor(
    private readonly IOPservice: IOPService,
    private readonly formularioService: FormularioService
  ) {}
  obtenerCodigosOrigenes(nodo: Nodo) {
    const mapeoCertificado = nodo.configuracion.mapeoConfig
    const mapeoQr = nodo.configuracion.qr.informacionAdicional
    const mapeoListas = nodo.configuracion?.mapeoListasConfig ?? []
    const mapeoListasConfig = mapeoListas.map((mapeo) => ({
      origen: mapeo.rutaListaOrigen,
      estatico: false,
      destino: mapeo.rutaListaDestino,
    }))
    const mapeoConfig = [...mapeoCertificado, ...mapeoQr, ...mapeoListasConfig]

    return obtenerCodigos(mapeoConfig)
  }

  async obtenerDatosEntrada(
    nodo: Nodo,
    datosOrigenes: any,
    transaccion?: EntityManager
  ) {
    const formulario = await this.formularioService.obtenerFormularioPorId(
      nodo.idRecurso!,
      transaccion
    )

    const mapeoConfigSesion = obtenerMapeoConfigSesion(formulario)
    const mapeoConfig = nodo.configuracion.mapeoConfig

    const mapeoCamposConfig = [...mapeoConfig, ...mapeoConfigSesion]
    const datosCampos = mapearDatos(datosOrigenes, mapeoCamposConfig, 'label')

    const mapeoQr = nodo.configuracion.qr.informacionAdicional
    const infoAdicionalQr = mapearDatos(datosOrigenes, mapeoQr, 'label')

    //Mapeo de listas
    const mapeoListasConfig = nodo.configuracion?.mapeoListasConfig ?? []

    const datosListas = mapeoListasConfig.reduce(
      (datosListas, mapeoListaConfig) => {
        const datos = mapearDatosLista(datosOrigenes, mapeoListaConfig, 'label')
        return { ...datosListas, ...datos }
      },
      {}
    )

    const datosCertificado = { ...datosCampos, ...datosListas }

    return Promise.resolve({
      certificadoDetalle: this.formatearDatosObjeto(datosCertificado),
      infoAdicionalQr: formatearContexto(infoAdicionalQr),
    })
  }

  async obtenerDatosSalida() {
    // Nodo certificado no tiene datos de salida.
    return await Promise.resolve({})
  }

  async obtenerRespuestaError(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    // Nodo certificado no tiene datos de salida.
    const respuestaError = await this.IOPservice.optenerPorIdTramitePasoError(
      idTramitePaso,
      transaccion
    )
    return {
      entrada: respuestaError?.entrada,
      salida: respuestaError?.respuesta,
    }
  }

  private formatearDatosObjeto(datos: Record<string, any>) {
    return Object.entries(datos).reduce(
      (formDetalle, [key, value]) => {
        const esArray = Array.isArray(value)

        formDetalle[key] = {
          componente: '',
          tipo: '',
          multiple: esArray,
          valores: esArray ? value : [value],
        }

        return formDetalle
      },
      {} as Record<string, FormDetalleType>
    )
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
