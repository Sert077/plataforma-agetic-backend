export interface EntidadCierre extends Entidad {
  cierre: Cierre
}

export interface Entidad {
  id: string
  nombre: string
  sigla: string
  estado: string
}

export interface Cierre {
  profundidad: number
  idAncestro: string | undefined
}

export class ArbolEntidad {
  private nodoInicial: NodoEntidad
  constructor(listaEntidades: EntidadCierre[]) {
    const entidadesPadres = {}
    let raiz
    for (const entidad of listaEntidades) {
      const idAncestro = entidad.cierre.idAncestro
      if (idAncestro) {
        if (!entidadesPadres[idAncestro]) entidadesPadres[idAncestro] = []
        entidadesPadres[idAncestro].push(entidad)
      } else {
        raiz = entidad
      }
    }
    this.nodoInicial = this.cargarArbol(raiz, entidadesPadres)
  }

  public obtenerRamaComoObjetos(idRama: string, excluir?: string) {
    const rama = this.buscarNodoHijo(this.nodoInicial, idRama)
    return this.obtenerObjetos(rama, [], excluir)
  }

  public obtenerOrganigrama(idRama: string) {
    const rama = this.buscarNodoHijo(this.nodoInicial, idRama)
    const nodos: any = []
    const conexiones: any = []
    this.organigrama(rama, nodos, conexiones)
    return { nodos, conexiones }
  }

  private organigrama(nodo: NodoEntidad, nodos: any[], conexiones: any[]) {
    nodos.push({
      id: nodo.obtenerIdEntidad(),
      position: {
        x: 0,
        y: 0,
      },
      data: {
        sigla: nodo.obtenerEntidad().sigla,
        label: nodo.obtenerEntidad().nombre,
      },
      type: 'organigrama',
      draggable: false,
    })
    for (const hijo of nodo.obtenerEntidadesHijas()) {
      conexiones.push({
        id: hijo.obtenerIdEntidad(),
        source: nodo.obtenerIdEntidad(),
        target: hijo.obtenerIdEntidad(),
        animated: true,
      })
      this.organigrama(hijo, nodos, conexiones)
    }
  }

  public obtenerHijosDirectosPaginado(idRama: string): [Entidad[], number] {
    const rama = this.buscarNodoHijo(this.nodoInicial, idRama)
    if (!rama) return [[], 0]
    const filas = rama.obtenerEntidadesHijas()
    return [
      filas.map((nodo) => {
        return nodo.obtenerEntidad()
      }),
      filas.length,
    ]
  }

  public obtenerHijosDirectos(idRama: string): [Entidad[], number] {
    const rama = this.buscarNodoHijo(this.nodoInicial, idRama)
    if (!rama) return [[], 0]
    const filas = rama.obtenerEntidadesHijas()
    return filas.map((nodo) => {
      return nodo.obtenerEntidad()
    })
  }

  public obtenerRamaPaginado(idRama: string): [Entidad[], number] {
    const rama = this.buscarNodoHijo(this.nodoInicial, idRama)
    const filas = this.obtenerObjetos(rama, [])
    return [filas, filas.length]
  }

  private obtenerObjetos(
    nodo: NodoEntidad,
    objetos: EntidadCierre[],
    excluir?: string
  ) {
    if (excluir !== nodo.obtenerIdEntidad()) objetos.push(nodo.obtenerEntidad())
    for (const hijo of nodo.obtenerEntidadesHijas()) {
      this.obtenerObjetos(hijo, objetos)
    }
    return objetos
  }

  public buscarNodoHijo(nodo: NodoEntidad, idRama: string) {
    if (nodo.obtenerIdEntidad() === idRama) return nodo
    for (const hijo of nodo.obtenerEntidadesHijas()) {
      const rama = this.buscarNodoHijo(hijo, idRama)
      if (rama) return rama
    }
  }

  public obtenerNodoRaiz() {
    return this.nodoInicial
  }

  private cargarArbol(entidadRaiz: EntidadCierre, entidadesPadres) {
    const nodo = new NodoEntidad(entidadRaiz)
    if (entidadesPadres[entidadRaiz.id]) {
      const hijos = entidadesPadres[entidadRaiz.id]
      for (const hijo of hijos) {
        const nodoHijo = this.cargarArbol(hijo, entidadesPadres)
        if (nodoHijo) nodo.cargarEntidadHija(nodoHijo)
      }
    }
    return nodo
  }
}

class NodoEntidad {
  private idEntidad: string
  private entidad: EntidadCierre
  private entidadesHijas: NodoEntidad[]

  constructor(nuevaEntidad: EntidadCierre) {
    this.entidad = nuevaEntidad
    this.idEntidad = nuevaEntidad.id
    this.entidadesHijas = []
  }

  public obtenerIdEntidad() {
    return this.idEntidad
  }

  public obtenerEntidad() {
    return this.entidad
  }

  public obtenerEntidadesHijas() {
    return this.entidadesHijas
  }

  public cargarEntidadHija(entidad: NodoEntidad) {
    return this.entidadesHijas.push(entidad)
  }
}
