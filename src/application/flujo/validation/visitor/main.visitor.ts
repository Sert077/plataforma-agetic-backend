import { Injectable } from '@nestjs/common'
import { MainVisitorContext } from '../constant'
import { Visitor } from '../interface/visitor.interface'
import { NodoGrafo } from '../util/nodo-grafo'
import { MapeoVisitor } from './mapeo.visitor'
import { SalidaVisitor } from './salida.visitor'
import { ErroresFlujo } from '../util/errores-flujo'
import { ConfiguracionVisitor } from './configuracion.visitor'
import { EntityManager } from 'typeorm'
import { BuclesVisitor } from './bucles.visitor'

/**
 * Se encarga de llamar a otros visitor para la validacion
 * @note este visitor recorre todo el grafo validando unicamente los nodos conectados
 */
@Injectable()
export class MainVisitor implements Visitor {
  constructor(
    private readonly salidaVisitor: SalidaVisitor,
    private readonly mapeoVisitor: MapeoVisitor,
    private readonly configuracionVisitor: ConfiguracionVisitor,
    private readonly buclesVisitor: BuclesVisitor
  ) {}
  async validarTarea(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.configuracionVisitor,
      erroresFlujo,
      undefined,
      transaccion
    )
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarDerivador(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.configuracionVisitor, erroresFlujo)
    await nodoGrafo.accept(this.buclesVisitor, erroresFlujo)
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarInicio(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(this.buclesVisitor, erroresFlujo)
    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarFormulario(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(this.buclesVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await nodoGrafo.accept(
      this.configuracionVisitor,
      erroresFlujo,
      undefined,
      transaccion
    )

    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarCertificado(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await nodoGrafo.accept(
      this.configuracionVisitor,
      erroresFlujo,
      undefined,
      transaccion
    )

    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarDecision(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(this.buclesVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await nodoGrafo.accept(
      this.configuracionVisitor,
      erroresFlujo,
      undefined,
      transaccion
    )

    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarMensajeria(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await nodoGrafo.accept(
      this.configuracionVisitor,
      erroresFlujo,
      undefined,
      transaccion
    )

    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarFin(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarPago(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.configuracionVisitor,
      erroresFlujo,
      undefined,
      transaccion
    )
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarIop(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await nodoGrafo.accept(
      this.configuracionVisitor,
      erroresFlujo,
      undefined,
      transaccion
    )

    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarIopCifrado(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    await nodoGrafo.accept(this.salidaVisitor, erroresFlujo)
    await nodoGrafo.accept(
      this.mapeoVisitor,
      erroresFlujo,
      contexto?.mapeoVisitorContext
    )
    await nodoGrafo.accept(
      this.configuracionVisitor,
      erroresFlujo,
      undefined,
      transaccion
    )

    await this.validarHijos(nodoGrafo, erroresFlujo, contexto, transaccion)
  }

  async validarHijos(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: MainVisitorContext,
    transaccion?: EntityManager
  ) {
    contexto?.visitados.push(nodoGrafo.obtenerId())
    for (const nodoGrafoHijo of nodoGrafo.obtenerNodosHijos()) {
      if (!contexto?.visitados.includes(nodoGrafoHijo.obtenerId())) {
        await nodoGrafoHijo.accept(this, erroresFlujo, contexto, transaccion)
      }
    }
  }
}
