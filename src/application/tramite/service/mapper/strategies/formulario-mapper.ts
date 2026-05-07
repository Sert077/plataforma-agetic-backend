import { FormularioService } from '@/application/entidad/service/formulario.service'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { TramiteArchivoService } from '@/application/tramite/service/tramite-archivo.service'
import {
  mapearDatos,
  mapearDatosLista,
  obtenerCodigos,
  obtenerMapeoConfigSesion,
} from '@/common/utils/mapper'
import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { DataMapper } from '../../interfaces/data-mapper.interface'
import { FormDetalleType } from '../types/entradaNodos'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { generarEstructuraIntegridadDatos } from '@/application/entidad/service/validacion/util/integridad-datos-estructura'

@Injectable()
export class FormularioMapper implements DataMapper {
  constructor(
    private readonly tramiteArchivoService: TramiteArchivoService,
    private readonly formularioService: FormularioService,
    private readonly IOPService: IOPService
  ) {}

  obtenerCodigosOrigenes(nodo: Nodo) {
    const mapeoCamposConfig = nodo.configuracion?.mapeoConfig ?? []
    const mapeoListas = nodo.configuracion?.mapeoListasConfig ?? []
    const mapeoListasConfig = mapeoListas.map((mapeo) => ({
      origen: mapeo.rutaListaOrigen,
      estatico: false,
      destino: mapeo.rutaListaDestino,
    }))
    const mapeoConfig = [...mapeoCamposConfig, ...mapeoListasConfig]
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

    // Mapeo de campos
    const mapeoConfigSesion = obtenerMapeoConfigSesion(formulario)

    const mapeoConfig = nodo.configuracion?.mapeoConfig ?? []

    const mapeoCamposConfig = [...mapeoConfig, ...mapeoConfigSesion]

    const datosCampos = mapearDatos(datosOrigenes, mapeoCamposConfig, 'label')

    //Mapeo de listas
    const mapeoListasConfig = nodo.configuracion?.mapeoListasConfig ?? []

    const datosListas = mapeoListasConfig.reduce(
      (datosListas, mapeoListaConfig) => {
        const datos = mapearDatosLista(datosOrigenes, mapeoListaConfig, 'label')
        return { ...datosListas, ...datos }
      },
      {}
    )

    const datosForm = { ...datosCampos, ...datosListas }

    return {
      formularioDetalle: this.formatearDatosObjeto(datosForm),
      integridadFormDetalle: generarEstructuraIntegridadDatos(
        formulario.contenedor,
        datosForm
      ),
    }
  }

  async obtenerDatosSalida(idPaso: string, transaccion?: EntityManager) {
    const formDetalle =
      await this.tramiteArchivoService.obtenerFormDetallePorIdTramitePaso(
        idPaso,
        transaccion
      )

    return this.formatearDatosForm(formDetalle)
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

  private formatearDatosForm(formDetalle: Record<string, FormDetalleType>) {
    return Object.entries(formDetalle).reduce(
      (datos, [key, componente]) => {
        datos[key] = componente.multiple
          ? componente.valores
          : componente.valores?.[0] ?? {}

        return datos
      },
      {} as Record<string, any>
    )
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
