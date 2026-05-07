import { Injectable, NotFoundException } from '@nestjs/common'
import { NodoService } from '../service/nodo.service'
import { ConexionService } from '../service/conexion.service'
import { EntityManager } from 'typeorm'
import { Messages } from '@/common/constants/response-messages'
import { NodoGrafo } from './util/nodo-grafo'
import { NodoTipo } from '../constant'
import { MainVisitorContext } from './constant'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { Nodo } from '../entity/nodo.entity'
import { MainVisitor } from './visitor/main.visitor'
import { ErroresFlujo } from './util/errores-flujo'

@Injectable()
export class ValidacionFlujoService {
  constructor(
    private readonly nodoService: NodoService,
    private readonly conexionService: ConexionService,
    private readonly formularioService: FormularioService,
    private readonly mainVisitor: MainVisitor
  ) {}

  async validarFlujo(idFlujo: string, transaccion?: EntityManager) {
    const dicNodos: { [key: string]: NodoGrafo } = {}
    let nodoInicio: NodoGrafo | null = null
    let nodoFin: NodoGrafo | null = null

    const nodos = await this.nodoService.buscarPorIdFlujo(idFlujo, transaccion)
    const nodosGrafos: NodoGrafo[] = []

    if (nodos.length === 0) throw new NotFoundException(Messages.NODES_REQUIRED)
    const idsNodos = nodos.map((nodo) => nodo.id)
    const conexiones = await this.conexionService.obtenerConexionesPorIds(
      idsNodos,
      transaccion
    )

    for (const nodo of nodos) {
      const recurso = await this.obtenerRecursoNodo(nodo, transaccion)
      const nodoGrafo = new NodoGrafo(nodo, recurso)
      nodosGrafos.push(nodoGrafo)
      dicNodos[nodo.id] = nodoGrafo
      if (nodo.tipo === NodoTipo.INICIO) {
        nodoInicio = nodoGrafo
      }

      if (nodo.tipo === NodoTipo.FIN) {
        nodoFin = nodoGrafo
      }
    }

    for (const conexion of conexiones) {
      const origen = dicNodos[conexion.idNodo]
      const destino = dicNodos[conexion.destino]
      if (!origen || !destino)
        throw new NotFoundException(Messages.NOT_FOUND_NODE)

      origen.insertarNodoHijo(destino)
      origen.insertarConexion(conexion)
    }

    const erroresFlujo = new ErroresFlujo()

    if (!nodoInicio) {
      erroresFlujo.agregarErrorFlujo(Messages.INIT_NODE_REQUIRED)
    }

    if (!nodoFin) {
      erroresFlujo.agregarErrorFlujo(Messages.END_NODE_REQUIRED)
    }

    // Mapeo visitor necesita esta información
    const codigosFlujo = this.obtenerCodigosFlujo(nodosGrafos)

    const mainVisitorContext = {
      mapeoVisitorContext: codigosFlujo,
      visitados: [],
    } as MainVisitorContext

    if (nodoInicio)
      await (nodoInicio as NodoGrafo).accept(
        this.mainVisitor,
        erroresFlujo,
        mainVisitorContext,
        transaccion
      )

    // Validación de nodos aislados
    for (const nodo of nodos) {
      if (!mainVisitorContext.visitados.includes(nodo.id)) {
        erroresFlujo.agregarErrorValidacion(nodo, Messages.NODE_ISOLATED)
      }
    }
    return erroresFlujo.obtenerErroresFlujo()
  }

  async obtenerRecursoNodo(nodo: Nodo, transaccion?: EntityManager) {
    if (nodo.tipo === NodoTipo.FORM && nodo.idRecurso) {
      const formulario = await this.formularioService.buscarPorID(
        nodo.idRecurso,
        transaccion
      )
      return formulario
    }
    return null
  }

  obtenerCodigosFlujo(nodosGrafos: NodoGrafo[]) {
    const codigos: Record<string, string[]> = {}

    for (const nodoGrafo of nodosGrafos) {
      const nodo = nodoGrafo.obtenerNodo()
      if (nodo.tipo === NodoTipo.FORM && nodo.idRecurso) {
        const formulario = nodoGrafo.obtenerRecurso()
        codigos[nodo.codigo] = formulario.metadata.nombresObjetos
      } else {
        codigos[nodo.codigo] = []
      }
    }

    return codigos
  }
}
