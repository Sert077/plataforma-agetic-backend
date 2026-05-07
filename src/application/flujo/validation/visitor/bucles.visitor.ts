import { Visitor } from '../interface/visitor.interface'
import { ErroresFlujo } from '../util/errores-flujo'
import { NodoGrafo } from '../util/nodo-grafo'
import { Injectable } from '@nestjs/common'
import { EstadoConexionFin } from '../constant'
import { NodoTipo } from '../../constant'
import { Messages } from '@/common/constants/response-messages'

/**
 * Visitor que comprueba que los nodos que tengan bifurcaciones y el nodo inicio tengan
 * una salida al nodo fin, para asegurarse que no conformen bucles.
 */

@Injectable()
export class BuclesVisitor implements Visitor {
  validarInicio(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    if (!this.tieneConexionConFinal(nodoGrafo)) {
      erroresFlujo.agregarErrorValidacion(
        nodoGrafo.obtenerNodo(),
        Messages.NODE_WITH_INVALID_PATH
      )
    }
  }

  validarFormulario(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    if (!this.tieneConexionConFinal(nodoGrafo)) {
      erroresFlujo.agregarErrorValidacion(
        nodoGrafo.obtenerNodo(),
        Messages.NODE_WITH_INVALID_PATH
      )
    }
  }

  validarDecision(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    if (!this.tieneConexionConFinal(nodoGrafo)) {
      erroresFlujo.agregarErrorValidacion(
        nodoGrafo.obtenerNodo(),
        Messages.NODE_WITH_INVALID_PATH
      )
    }
  }

  validarIopCifrado() {}
  validarDerivador() {}
  validarTarea() {}
  validarCertificado() {}
  validarMensajeria() {}
  validarFin() {}
  validarPago() {}
  validarIop() {}

  /**
   * Verifica si el nodo tiene conexión con el nodo final
   *
   * @param nodoGrafo El nodo grafo a verificar
   * @returns true si tiene conexión con el final
   */
  tieneConexionConFinal(nodoGrafo: NodoGrafo) {
    if (nodoGrafo.obtenerNodosHijos().length === 0) {
      return false
    }
    for (const nodoGrafoHijo of nodoGrafo.obtenerNodosHijos()) {
      const respuestaNodoGrafo = this.buscarNodoGrafoFinal(nodoGrafoHijo)
      if (!respuestaNodoGrafo) {
        return false
      }
      if (
        respuestaNodoGrafo.obtenerEstadoConexionFin() ===
        EstadoConexionFin.SIN_CONEXION
      ) {
        return true // false: si se quiere que todos los nodos consiguientes manden un error
      }
    }
    return true
  }

  /**
   * Busca el nodo final recursivamente
   *
   * @param nodoGrafoActual El nodo que se esta revisando
   * @param visitados Arreglo de id's de los nodos ya visitados
   * @returns null si no encontró una conexión con el final o NodoGrafo si lo encuentra
   */
  buscarNodoGrafoFinal(
    nodoGrafoActual: NodoGrafo,
    visitados: string[] = []
  ): NodoGrafo | null {
    visitados.push(nodoGrafoActual.obtenerId())
    if (
      nodoGrafoActual.obtenerTipo() === NodoTipo.FIN ||
      nodoGrafoActual.obtenerEstadoConexionFin() !==
        EstadoConexionFin.INDETERMINADO
    ) {
      return nodoGrafoActual
    }

    for (const nodoGrafoHijo of nodoGrafoActual.obtenerNodosHijos()) {
      if (!visitados.includes(nodoGrafoHijo.obtenerId())) {
        const resultado = this.buscarNodoGrafoFinal(nodoGrafoHijo, visitados)
        if (resultado) {
          nodoGrafoActual.marcarComoConectadoAlFinal()
          return resultado
        } else {
          nodoGrafoActual.marcarComoDesconectadoAlFinal()
        }
      }
    }

    return null
  }
}
