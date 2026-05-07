import { Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { Messages } from '@/common/constants/response-messages'
import { ConexionService } from './conexion.service'
import { NodoService } from './nodo.service'
import { Nodo } from '../entity/nodo.entity'
import { BaseService } from '@/common/base'
import { GrafoFlujo } from '../util/flujo'
import { AsignacionPermisoEstado } from '../constant'

@Injectable()
export class GrafoService extends BaseService {
  constructor(
    private readonly conexionService: ConexionService,
    private readonly nodoService: NodoService
  ) {
    super()
  }

  async armarGrafoFlujo(
    idFlujo: string,
    transaccion?: EntityManager
  ): Promise<GrafoFlujo> {
    const nodos = await this.nodoService.buscarPorIdFlujo(idFlujo, transaccion)
    if (nodos.length === 0) throw new NotFoundException(Messages.NOT_FOUND_NODE)

    const idsNodos: string[] = []
    const newNodos = nodos.map((nodo) => {
      idsNodos.push(nodo.id)
      const newNodo = new Nodo({
        ...nodo,
        asignacionesPermisos: nodo.asignacionesPermisos.filter(
          (asignacion) => asignacion.estado === AsignacionPermisoEstado.ACTIV0
        ),
      })
      return newNodo
    })

    const conexiones = await this.conexionService.obtenerConexionesPorIds(
      idsNodos,
      transaccion
    )
    const grafo = new GrafoFlujo(newNodos, conexiones)
    return grafo
  }

  async obtenerNodosAnteriores(
    idNodo: string,
    idEntidad: string,
    transaccion?: EntityManager,
    nodosExcepciones: Array<string> = []
  ) {
    const nodo = await this.nodoService.obtenerNodoValidadoEntidad(
      idNodo,
      idEntidad,
      transaccion
    )
    const grafo = await this.armarGrafoFlujo(nodo.idFlujo, transaccion)
    const nodos = grafo.obtenerNodosAnteriores(idNodo, nodosExcepciones)
    return Object.values(nodos).map((itemNodo: Nodo) => {
      return {
        id: itemNodo.id,
        tipo: itemNodo.tipo,
        codigo: itemNodo.codigo,
        estado: itemNodo.estado,
        idFlujo: itemNodo.idFlujo,
        idRecurso: itemNodo.idRecurso,
        nombre: itemNodo.nombre,
        configuracion: itemNodo.configuracion,
      }
    })
  }

  async obtenerSiguientesNodos(
    idNodo: string,
    idEntidad?: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.nodoService.buscarPorId(idNodo, transaccion)

    const grafo = await this.armarGrafoFlujo(nodo.idFlujo, transaccion)
    const nodos = grafo.obtenerConexionesDelNodo(idNodo)

    return nodos.map((itemNodo) => {
      const nodo = itemNodo.obtenerNodo()
      return {
        id: nodo.id,
        tipo: nodo.tipo,
        codigo: nodo.codigo,
        estado: nodo.estado,
        idFlujo: nodo.idFlujo,
        idRecurso: nodo.idRecurso,
        nombre: nodo.nombre,
      }
    })
  }

  async existeNodoSiguiente(
    idFlujo: string,
    idNodo: string,
    transaccion?: EntityManager
  ) {
    const grafo = await this.armarGrafoFlujo(idFlujo, transaccion)
    return grafo.existeNodoSiguiente(idNodo)
  }

  obtenerPrimerNodoHabil(grafoFlujo: GrafoFlujo) {
    const NodoRaiz = grafoFlujo.obtenerNodoRaiz().obtenerNodo()
    const conexion = grafoFlujo.obtenerConexionesDelNodo(NodoRaiz.id)
    if (conexion.length === 0) {
      throw new NotFoundException(Messages.NOT_FOUND_NEXT_NODE)
    }

    return conexion[0].obtenerNodo()
  }

  obtenerNodoInicial(grafo: GrafoFlujo) {
    return grafo.obtenerNodoRaiz().obtenerNodo()
  }

  obtenerNodoActual(grafo: GrafoFlujo, idNodo: string) {
    const nodo = grafo.buscarNodo(idNodo)

    if (!nodo) {
      throw new NotFoundException(Messages.NOT_FOUND_NODE_GRAPH)
    }
    return nodo.obtenerNodo()
  }
}
