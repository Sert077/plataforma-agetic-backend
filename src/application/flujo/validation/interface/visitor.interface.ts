import { EntityManager } from 'typeorm'
import { ErroresFlujo } from '../util/errores-flujo'
import { NodoGrafo } from '../util/nodo-grafo'

export interface Visitor {
  validarInicio(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarFormulario(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarCertificado(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarDecision(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarMensajeria(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarFin(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarPago(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarIop(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarIopCifrado(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarTarea(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )

  validarDerivador(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  )
}
