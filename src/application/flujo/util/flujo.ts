import { NotFoundException } from '@nestjs/common'

import { Conexion } from '../entity/conexion.entity'
import { Nodo } from '../entity/nodo.entity'
import { NodoTipo } from '../constant'

class ConexionFlujo {
  private origen: NodoFlujo
  private destino: NodoFlujo
  private tipo: string

  constructor(origen: NodoFlujo, destino: NodoFlujo, tipo: string) {
    this.origen = origen
    this.destino = destino
    this.tipo = tipo
  }

  public obtenerOrigen() {
    return this.origen
  }

  public obtenerDestino() {
    return this.destino
  }

  public obtenerTipoConexion() {
    return this.tipo
  }
}

export class NodoFlujo {
  private idNodo: string
  private nodo: Nodo
  private conexiones: ConexionFlujo[]

  constructor(nuevoNodo: Nodo) {
    this.nodo = nuevoNodo
    this.idNodo = nuevoNodo.id
    this.conexiones = []
  }

  public obtenerIdNodo() {
    return this.idNodo
  }

  public obtenerNodo() {
    return this.nodo
  }

  public obtenerConexiones() {
    return this.conexiones
  }

  public cargarConexion(conexion: ConexionFlujo) {
    return this.conexiones.push(conexion)
  }
}

export class GrafoFlujo {
  private nodos: { [key: string]: NodoFlujo } = {}
  private nodoRaiz: NodoFlujo
  private conexiones: Conexion[]

  constructor(nodos: Nodo[], conexiones: Conexion[]) {
    this.conexiones = conexiones
    this.cargarGrafo(nodos, conexiones)
  }

  private cargarGrafo(nodos: Nodo[], conexiones: Conexion[]) {
    nodos.map((nodo) => {
      const nuevoNodo = new NodoFlujo(nodo)
      this.nodos[nodo.id] = nuevoNodo
    })
    conexiones.map((conexion) => {
      const origen = this.nodos[conexion.idNodo]
      const destino = this.nodos[conexion.destino]
      if (!origen || !destino) throw new NotFoundException('Nodo no encontrado')
      const nuevoConexion = new ConexionFlujo(origen, destino, conexion.tipo)
      origen.cargarConexion(nuevoConexion)
      if (origen.obtenerNodo().tipo === NodoTipo.INICIO) {
        this.nodoRaiz = origen
      }
    })
    //iteramos de nuevo validamos cada nodo, para obtener sus conexiones y verificar cada uno
  }

  public buscarNodo(idNodo): NodoFlujo | undefined {
    return this.nodos[idNodo]
  }

  public buscarNodoGrafo(
    idNodo,
    raiz?: NodoFlujo,
    memoria?
  ): NodoFlujo | undefined {
    if (!raiz) raiz = this.nodoRaiz
    if (!memoria) memoria = {}
    if (!memoria[raiz.obtenerIdNodo()]) {
      const conexiones = raiz.obtenerConexiones()
      memoria[raiz.obtenerIdNodo()] = raiz.obtenerNodo()
      if (raiz.obtenerIdNodo() === idNodo) return raiz
      for (const conexion of conexiones) {
        const res = this.buscarNodoGrafo(
          idNodo,
          conexion.obtenerDestino(),
          memoria
        )
        if (res) return res
      }
    }
  }

  public esNodoValido(idNodo: string) {
    const nodo = this.buscarNodo(idNodo)
    if (!nodo) return false
    const conexiones = nodo.obtenerConexiones()
    const conexionFin = conexiones.length > 0 ? true : false
    const conexionInicio = this.conexiones.find((conexion) => {
      return conexion.destino === nodo.obtenerIdNodo()
    })
      ? true
      : false
    return conexionFin && conexionInicio
  }

  public esConexionValido(idNodo: string) {
    const conexiones = this.conexiones
    const destinos = {}
    conexiones.map((conexion) => {
      if (destinos[conexion.destino])
        destinos[conexion.destino].push(conexion.idNodo)
      else destinos[conexion.destino] = [conexion.idNodo]
    })
    const res = conexiones.filter((conexion) => {
      return (
        conexion.idNodo === idNodo &&
        (conexion.destino === idNodo ||
          destinos[conexion.idNodo].find((nodo) => {
            return nodo === conexion.destino
          }))
      )
    })
    return res.length > 0 ? false : true
  }

  public obtenerNodoRaiz(): NodoFlujo {
    return this.nodoRaiz
  }

  public obtenerNodosAnteriores(
    idNodoFin?: string,
    excepciones?: Array<string>
  ) {
    const nodos = {}
    this.obtenerNodosFlujo(this.nodoRaiz, nodos, idNodoFin, excepciones)
    return nodos
  }

  public obtenerNodosAnteriores1(idNodo: string) {
    const conexionesNodo = this.conexiones.filter(
      (conexione) => conexione.destino === idNodo
    )
    const nodoAteriores: NodoFlujo[] = []
    for (const conexion of conexionesNodo) {
      const nodo = this.buscarNodo(conexion.idNodo)
      if (nodo) {
        nodoAteriores.push(nodo)
      }
    }
    return nodoAteriores
  }

  private obtenerNodosFlujo(
    raiz: NodoFlujo,
    nodos,
    idNodoFin?: string,
    excepciones: Array<string> = [],
    memoria = {}
  ) {
    if (!memoria[raiz.obtenerIdNodo()]) {
      const conexiones = raiz.obtenerConexiones()
      memoria[raiz.obtenerIdNodo()] = raiz.obtenerNodo()
      if (
        (raiz.obtenerNodo().tipo === NodoTipo.FIN && !idNodoFin) ||
        raiz.obtenerIdNodo() === idNodoFin
      )
        this._cargarNodos(nodos, memoria, idNodoFin, excepciones)
      if (raiz.obtenerIdNodo() !== idNodoFin)
        for (const conexion of conexiones) {
          this.obtenerNodosFlujo(
            conexion.obtenerDestino(),
            nodos,
            idNodoFin,
            excepciones,
            {
              ...memoria,
            }
          )
        }
    } else this._cargarNodos(nodos, memoria, idNodoFin, excepciones)
  }

  private _cargarNodos(
    nodos,
    memoria,
    idNodoFin,
    excepciones: Array<string> = []
  ) {
    const nodosExcepciones = [NodoTipo.INICIO, NodoTipo.FIN].concat(excepciones)
    for (const key of Object.keys(memoria)) {
      if (
        !nodosExcepciones.some(
          (excepcion) => excepcion === memoria[key].tipo
        ) &&
        memoria[key].id !== idNodoFin
      )
        nodos[key] = memoria[key]
    }
  }

  public imprimir() {
    this.imprimirFlujo(this.nodoRaiz)
  }

  public imprimirRango(idInicio, idFin) {
    const nodoInicio = this.buscarNodoGrafo(idInicio)
    if (nodoInicio) this.imprimirFlujo(nodoInicio, idFin)
  }

  private imprimirFlujo(raiz: NodoFlujo, idNodoFin?: string, memoria = {}) {
    if (!memoria[raiz.obtenerIdNodo()]) {
      const conexiones = raiz.obtenerConexiones()
      if (
        (raiz.obtenerNodo().tipo === NodoTipo.FIN && !idNodoFin) ||
        raiz.obtenerIdNodo() === idNodoFin
      ) {
        let camino = ''
        for (const key of Object.keys(memoria)) {
          camino = camino + `${memoria[key].tipo} -> `
        }
        camino = camino + raiz.obtenerNodo().tipo
      }
      memoria[raiz.obtenerIdNodo()] = raiz.obtenerNodo()
      if (raiz.obtenerIdNodo() !== idNodoFin)
        for (const conexion of conexiones) {
          const memoria2 = { ...memoria }
          this.imprimirFlujo(conexion.obtenerDestino(), idNodoFin, memoria2)
        }
    } else {
      let camino = ''
      for (const key of Object.keys(memoria)) {
        camino = camino + `${memoria[key].tipo} -> `
      }
      camino = camino + raiz.obtenerNodo().tipo
    }
  }

  public obtenerConexionesDelNodo(idNodo: string): NodoFlujo[] {
    const nodoActual = this.buscarNodoGrafo(idNodo)
    if (!nodoActual) return []
    const conexiones = nodoActual.obtenerConexiones()
    return conexiones.map((conexion) => {
      return conexion.obtenerDestino()
    })
  }

  public existeNodoSiguiente(idNodo: string): boolean {
    const conexiones = this.obtenerConexionesDelNodo(idNodo)
    return !conexiones.find((nodoFlujo) => {
      const nodo = nodoFlujo.obtenerNodo()
      return nodo.tipo === NodoTipo.FIN
    })
  }
}
