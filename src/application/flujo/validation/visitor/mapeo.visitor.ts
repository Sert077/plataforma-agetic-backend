import { NodoGrafo } from '../util/nodo-grafo'
import { Visitor } from '../interface/visitor.interface'
import { Injectable } from '@nestjs/common'
import { ErroresFlujo } from '../util/errores-flujo'
import { MapeoDto } from '../validator/comun.validator'
import { Messages } from '@/common/constants/response-messages'
import {
  CODIGO_SESION_OPERADOR,
  CODIGO_SESION_SOLICITANTE,
  CODIGO_VARIABLES_GLOBALES,
} from '@/common/constants'
import { MapeoListaDto, ProductosDto } from '../../dto'
import { tieneValor } from '@/common/utils/mapper'

const codigosSistema = [
  CODIGO_SESION_SOLICITANTE,
  CODIGO_SESION_OPERADOR,
  CODIGO_VARIABLES_GLOBALES,
]

/**
 * Valida que los datos de mapeo de un nodo sean validos.
 *
 * @note Los métodos requieren un contexto con los códigos de los nodos del flujo
 * @example
 * {
 *  'XASDADADS': // Codigo del nodo
 *    ['ASDASDCA4', '4ADASDCA4]' // Códigos de objetos (solo para formularios y certificados)
 *  '15SDADADS': []
 * }
 */
@Injectable()
export class MapeoVisitor implements Visitor {
  validarInicio() {}
  validarFin() {}
  validarPago(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto: Record<string, string[]>
  ) {
    const productos =
      (nodoGrafo.obtenerNodo().configuracion?.productos as ProductosDto[]) ?? []
    const mapeoConfig = productos.map((producto, index) => ({
      origen: producto.precio,
      destino: `precio ${index + 1}`,
      estatico: !producto.dinamico,
      tipoDestino: 'number',
      tipoOrigen: producto?.tipoOrigen,
    }))
    this.validarMapeo(nodoGrafo, mapeoConfig, contexto, erroresFlujo)
  }

  validarTarea(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto: Record<string, string[]>
  ) {
    const mapeoConfig =
      (nodoGrafo.obtenerNodo().configuracion?.mapeoConfig as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoConfig, contexto, erroresFlujo)
  }

  validarDerivador(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto: Record<string, string[]>
  ) {
    const mapeoConfig =
      (nodoGrafo.obtenerNodo().configuracion?.mapeoConfig as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoConfig, contexto, erroresFlujo)
  }

  validarFormulario(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto: Record<string, string[]>
  ) {
    const configuracion = nodoGrafo.obtenerNodo().configuracion
    const mapeoConfig = (configuracion?.mapeoConfig as MapeoDto[]) ?? []
    const mapeoListasConfig =
      (configuracion?.mapeoListasConfig as MapeoListaDto[]) ?? []

    this.validarMapeo(nodoGrafo, mapeoConfig, contexto, erroresFlujo)
    this.validarMapeoListas(nodoGrafo, mapeoListasConfig, erroresFlujo)
  }

  validarCertificado(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto: Record<string, string[]>
  ) {
    const configuracion = nodoGrafo.obtenerNodo().configuracion
    const mapeoConfig = (configuracion?.mapeoConfig as MapeoDto[]) ?? []
    const mapeoListasConfig =
      (configuracion?.mapeoListasConfig as MapeoListaDto[]) ?? []

    this.validarMapeo(nodoGrafo, mapeoConfig, contexto, erroresFlujo)
    this.validarMapeoListas(nodoGrafo, mapeoListasConfig, erroresFlujo)
  }

  validarDecision(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any
  ) {
    const mapeoConfig =
      (nodoGrafo.obtenerNodo().configuracion?.mapeoConfig as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoConfig, contexto, erroresFlujo)
  }

  validarMensajeria(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any
  ) {
    const mapeoConfig =
      (nodoGrafo.obtenerNodo().configuracion?.mapeoConfig as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoConfig, contexto, erroresFlujo)

    const mapeoDestinatario =
      (nodoGrafo.obtenerNodo().configuracion?.destinatario as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoDestinatario, contexto, erroresFlujo)
  }

  validarIop(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo, contexto?: any) {
    const configuracion = nodoGrafo.obtenerNodo().configuracion

    const mapeoBody = (configuracion?.mapeoBody as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoBody, contexto, erroresFlujo)

    const mapeoParams = (configuracion?.mapeoParams as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoParams, contexto, erroresFlujo)

    const mapeoPathParams = (configuracion?.mapeoPathParams as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoPathParams, contexto, erroresFlujo)

    const mapeoListasConfig =
      (configuracion?.mapeoBodyListas as MapeoListaDto[]) ?? []
    this.validarMapeoListas(nodoGrafo, mapeoListasConfig, erroresFlujo)
  }

  validarIopCifrado(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any
  ) {
    const configuracion = nodoGrafo.obtenerNodo().configuracion

    const mapeoBody = (configuracion?.mapeoBody as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoBody, contexto, erroresFlujo)

    const mapeoParams = (configuracion?.mapeoParams as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoParams, contexto, erroresFlujo)

    const mapeoPathParams = (configuracion?.mapeoPathParams as MapeoDto[]) ?? []
    this.validarMapeo(nodoGrafo, mapeoPathParams, contexto, erroresFlujo)

    const mapeoListasConfig =
      (configuracion?.mapeoBodyListas as MapeoListaDto[]) ?? []
    this.validarMapeoListas(nodoGrafo, mapeoListasConfig, erroresFlujo)
  }

  validarMapeo = (
    nodoGrafo: NodoGrafo,
    mapeos: MapeoDto[],
    codigosFlujo: Record<string, string[]> = {},
    erroresFlujo: ErroresFlujo
  ) => {
    for (const mapeo of mapeos) {
      const errorTipo = validarTipos(mapeo)
      if (errorTipo) {
        erroresFlujo.agregarErrorValidacion(nodoGrafo.obtenerNodo(), errorTipo)
        break
      }

      if (mapeo.estatico) {
        if (!tieneValor(mapeo.origen)) {
          erroresFlujo.agregarErrorValidacion(
            nodoGrafo.obtenerNodo(),
            Messages.EXCEPTION_NODO_DATA_ENTRY
          )
          break
        }
        continue
      }

      //Validación de mapeo dinámico
      const origen = mapeo.origen as string
      const [codigoNodo, codigoObjeto] = origen.split('.')

      const esNodoSistema = codigosSistema.includes(codigoNodo)
      if (esNodoSistema) continue

      const codigosObjetos = codigosFlujo[codigoNodo]

      if (codigosObjetos) {
        if (
          codigosObjetos.length > 0 &&
          !codigosObjetos.includes(codigoObjeto)
        ) {
          erroresFlujo.agregarErrorValidacion(
            nodoGrafo.obtenerNodo(),
            Messages.EXCEPTION_NODO_DATA_ENTRY_REFERENCE
          )
          break
        }
      } else {
        erroresFlujo.agregarErrorValidacion(
          nodoGrafo.obtenerNodo(),
          Messages.EXCEPTION_NODO_DATA_ENTRY
        )
        break
      }
    }
  }

  validarMapeoListas = (
    nodoGrafo: NodoGrafo,
    mapeos: MapeoListaDto[],
    erroresFlujo: ErroresFlujo
  ) => {
    for (const mapeoLista of mapeos) {
      for (const mapeo of mapeoLista?.mapeoConfig ?? []) {
        const errorTipo = validarTipos(mapeo)
        if (errorTipo) {
          erroresFlujo.agregarErrorValidacion(
            nodoGrafo.obtenerNodo(),
            errorTipo
          )
          break
        }
      }
    }
  }
}

function validarTipos(mapeo: MapeoDto) {
  const { tipoDestino, tipoOrigen } = mapeo
  if (!tipoOrigen || !tipoDestino) return

  const nombreDestino = mapeo.destino?.split('.').pop()

  const compatibilidades: Record<string, string[]> = {
    string: ['string', 'date', 'number', 'boolean'],
    number: ['number'],
    boolean: ['boolean'],
    date: ['date'],
  }

  if (!compatibilidades[tipoDestino]) {
    return `Tipo destino desconocido: ${tipoDestino}`
  }

  if (!compatibilidades[tipoDestino].includes(tipoOrigen)) {
    return `Error en la entrada de datos. El campo "${nombreDestino}" es de tipo "${tipoDestino}", pero se está intentando asignar un valor de tipo "${tipoOrigen}".`
  }

  return undefined
}
