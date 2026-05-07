import { NotFoundException } from '@nestjs/common'
import { NodoTipo } from '../../constant'
import { Nodo } from '../../entity/nodo.entity'
import { Visitor } from '../interface/visitor.interface'
import { ErroresFlujo } from './errores-flujo'
import { EntityManager } from 'typeorm'
import { EstadoConexionFin } from '../constant'
import { Conexion } from '../../entity/conexion.entity'

export class NodoGrafo {
  constructor(
    private readonly nodo: Nodo,
    private readonly recurso?: any,
    private readonly nodosHijos: NodoGrafo[] = [],
    private readonly conexiones: Conexion[] = [],
    private estadoConexionFin: EstadoConexionFin = EstadoConexionFin.INDETERMINADO // Para mejorar la busqueda
  ) {}

  public obtenerId() {
    return this.nodo.id
  }

  public obtenerTipo() {
    return this.nodo.tipo
  }

  public obtenerNodo() {
    return this.nodo
  }

  public obtenerNodosHijos() {
    return this.nodosHijos
  }

  public insertarNodoHijo(nodoHijo: NodoGrafo) {
    this.nodosHijos.push(nodoHijo)
  }

  public obtenerConexiones() {
    return this.conexiones
  }

  public insertarConexion(conexion: Conexion) {
    this.conexiones.push(conexion)
  }

  public obtenerEstadoConexionFin() {
    return this.estadoConexionFin
  }

  public marcarComoConectadoAlFinal() {
    this.estadoConexionFin = EstadoConexionFin.CON_CONEXION
  }

  public marcarComoDesconectadoAlFinal() {
    this.estadoConexionFin = EstadoConexionFin.SIN_CONEXION
  }

  public obtenerRecurso() {
    return this.recurso
  }

  async accept(
    visitor: Visitor,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    switch (this.obtenerTipo()) {
      case NodoTipo.INICIO:
        return await visitor.validarInicio(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.FIN:
        return await visitor.validarFin(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.FORM:
        return await visitor.validarFormulario(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.CERTIFICADO:
        return await visitor.validarCertificado(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.DECISION:
        return await visitor.validarDecision(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.IOP:
        return await visitor.validarIop(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.IOP_CIFRADO:
        return await visitor.validarIopCifrado(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.MENSAJERIA:
        return await visitor.validarMensajeria(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.PPE:
        return await visitor.validarPago(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.TAREA:
        return await visitor.validarTarea(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      case NodoTipo.DERIVADOR:
        return await visitor.validarDerivador(
          this,
          erroresFlujo,
          contexto,
          transaccion
        )
      default:
        throw new NotFoundException('No se encontró el tipo de nodo solicitado')
    }
  }
}
