import { Messages } from '@/common/constants/response-messages'
import { PreconditionFailedException } from '@nestjs/common'
import { ConexionTipo, NodoTipo } from '../constant'

interface NodoDto {
  id: string
  tipo: string
  camino: string
}

interface ConexionDto {
  origen: string
  destino: string
  tipo: string
}

class Conexion {
  private origen: Nodo
  private destino: Nodo
  private tipo: string

  constructor(origen: Nodo, destino: Nodo, tipo: string) {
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

class Nodo {
  private id: string
  private tipo: string
  private conexiones: Conexion[]
  private camino: string

  constructor(nuevoNodo: NodoDto) {
    this.id = nuevoNodo.id
    this.tipo = nuevoNodo.tipo
    this.camino = nuevoNodo.camino
    this.conexiones = []
  }

  public obtenerIdNodo() {
    return this.id
  }

  public obtenerTipo() {
    return this.tipo
  }

  public obtenerCamino() {
    return this.camino
  }

  public obtenerConexiones() {
    return this.conexiones
  }

  public cargarConexion(conexion: Conexion) {
    return this.conexiones.push(conexion)
  }
}

export class Grafo {
  private nodos: Map<string, Nodo> = new Map<string, Nodo>()

  constructor(nodos: NodoDto[], conexiones: ConexionDto[]) {
    this.cargarGrafo(nodos, conexiones)
  }

  private cargarGrafo(nodos: NodoDto[], conexiones: ConexionDto[]) {
    nodos.map((nodo) => {
      const nuevoNodo = new Nodo(nodo)
      this.nodos.set(nodo.id, nuevoNodo)
    })
    conexiones.map((conexion) => {
      const origen = this.nodos.get(conexion.origen)
      const destino = this.nodos.get(conexion.destino)
      if (!origen || !destino) throw new Error(Messages.NOT_FOUND_NODE_GRAPH)
      const nuevaConexion = new Conexion(origen, destino, conexion.tipo)
      origen.cargarConexion(nuevaConexion)
    })
  }

  public obtenerNodoPorId(id: string): Nodo | undefined {
    return this.nodos.get(id)
  }

  private calcularNivelesDesdeInicio(): Map<string, number> {
    const niveles = new Map<string, number>()
    const visitados = new Set<string>()
    const cola: { nodo: Nodo; nivel: number }[] = []

    const nodoInicio = Array.from(this.nodos.values()).find(
      (n) => n.obtenerTipo() === NodoTipo.INICIO
    )
    if (!nodoInicio) throw new Error(Messages.NOT_FOUND_NODE_INICIO)

    cola.push({ nodo: nodoInicio, nivel: 0 })
    visitados.add(nodoInicio.obtenerIdNodo())
    niveles.set(nodoInicio.obtenerIdNodo(), 0)

    while (cola.length > 0) {
      const { nodo, nivel } = cola.shift()!

      for (const conexion of nodo.obtenerConexiones()) {
        const destino = conexion.obtenerDestino()
        const idDestino = destino.obtenerIdNodo()
        if (!visitados.has(idDestino)) {
          visitados.add(idDestino)
          niveles.set(idDestino, nivel + 1)
          cola.push({ nodo: destino, nivel: nivel + 1 })
        }
      }
    }

    return niveles
  }

  // Validaciones
  private _existeNodoInicioAtras(
    id: string,
    visitados: Set<string> = new Set()
  ): boolean {
    if (visitados.has(id)) return false
    visitados.add(id)

    const nodo = this.obtenerNodoPorId(id)
    if (!nodo) return false

    if (nodo.obtenerTipo() === NodoTipo.INICIO) return true

    // Buscar todos los nodos que se conectan con este nodo
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    for (const [_, posiblePadre] of this.nodos.entries()) {
      for (const conexion of posiblePadre.obtenerConexiones()) {
        if (conexion.obtenerDestino().obtenerIdNodo() === id) {
          if (
            this._existeNodoInicioAtras(posiblePadre.obtenerIdNodo(), visitados)
          ) {
            return true
          }
        }
      }
    }

    return false
  }

  private validarContidadConexiones(
    idOrigen: string,
    idDestino: string,
    tipoConexion: string
  ) {
    const caminoOrigen = this.obtenerNodoPorId(idOrigen)?.obtenerCamino()
    const tipoDestino = this.obtenerNodoPorId(idDestino)?.obtenerTipo()
    if (
      tipoConexion === ConexionTipo.CONTINUAR &&
      tipoDestino === NodoTipo.FORM &&
      caminoOrigen !== ConexionTipo.OBSERVAR
    ) {
      let countContinuar = 0

      for (const [, nodo] of this.nodos.entries()) {
        for (const conexion of nodo.obtenerConexiones()) {
          if (
            conexion.obtenerDestino().obtenerIdNodo() === idDestino &&
            conexion.obtenerTipoConexion() === ConexionTipo.CONTINUAR
          ) {
            countContinuar++
          }
        }
      }

      if (countContinuar >= 1) {
        throw new PreconditionFailedException(
          'El nodo formulario ya tiene una conexión CONTINUAR.'
        )
      }
    }
  }

  public validarConexion(
    idOrigen: string,
    idDestino: string,
    tipoConexion: string
  ) {
    const origen = this.nodos.get(idOrigen)
    const destino = this.nodos.get(idDestino)

    if (!origen || !destino) throw new Error(Messages.NOT_FOUND_NODE_GRAPH)

    const tipoOrigen = origen.obtenerTipo()
    const tipoDestino = destino.obtenerTipo()
    const caminoOrigen = origen.obtenerCamino()
    const caminoDestino = destino.obtenerCamino()

    if (!this._existeNodoInicioAtras(idOrigen)) {
      throw new PreconditionFailedException(Messages.EXCEPTION_CONEXION_INICIO)
    }

    const niveles = this.calcularNivelesDesdeInicio()

    const nivelOrigen = niveles.get(origen.obtenerIdNodo()) ?? Infinity
    const nivelDestino = niveles.get(destino.obtenerIdNodo()) ?? Infinity

    const esAtras = nivelDestino < nivelOrigen

    // Reglas de conexión para camino observar
    if (tipoConexion === ConexionTipo.OBSERVAR) {
      if (
        tipoDestino !== NodoTipo.FORM &&
        tipoDestino !== NodoTipo.MENSAJERIA
      ) {
        throw new PreconditionFailedException(
          'Observar solo puede ir a formulario o mensajeria hacia atrás'
        )
      }
      if (!esAtras) {
        if (tipoDestino !== NodoTipo.MENSAJERIA) {
          throw new PreconditionFailedException(
            'Observar solo puede ir hacia atrás'
          )
        }
      }
    }

    if (caminoOrigen === ConexionTipo.OBSERVAR) {
      if (
        !(esAtras && tipoDestino === NodoTipo.FORM) &&
        !(tipoDestino === NodoTipo.MENSAJERIA)
      ) {
        throw new PreconditionFailedException(
          'Desde camino observar solo puede ir hacia formulario atrás'
        )
      }
    }

    if (tipoConexion === ConexionTipo.RECHAZAR) {
      if (tipoDestino !== NodoTipo.MENSAJERIA && tipoDestino !== NodoTipo.FIN) {
        throw new PreconditionFailedException(
          'Rechazar solo puede ir a mensajería o fin'
        )
      }
    }

    if (caminoOrigen === ConexionTipo.RECHAZAR) {
      if (tipoDestino !== NodoTipo.MENSAJERIA && tipoDestino !== NodoTipo.FIN) {
        throw new PreconditionFailedException(
          'Desde camino rechazar solo puede ir a mensajería o fin'
        )
      }
    }

    if (tipoConexion === ConexionTipo.CONTINUAR) {
      if (
        esAtras &&
        caminoOrigen !== ConexionTipo.OBSERVAR &&
        caminoOrigen !== ConexionTipo.RECHAZAR
      ) {
        throw new PreconditionFailedException(
          'Continuar no puede ir hacia atrás excepto si el camino es Observar o Rechazar'
        )
      }

      if (
        caminoDestino === ConexionTipo.OBSERVAR &&
        caminoOrigen !== ConexionTipo.OBSERVAR
      ) {
        const ids = this.obtenerIdsNodosPosterioresHastaNodoFinal(
          idDestino,
          caminoDestino,
          true
        )
        if (!ids)
          throw new PreconditionFailedException(
            'No puedes ir atrás desde Continuar'
          )
      }
    }

    if (tipoOrigen === NodoTipo.DECISION && tipoDestino === NodoTipo.FIN) {
      throw new PreconditionFailedException(
        'Decisión no puede conectarse a fin'
      )
    }

    if (tipoOrigen === NodoTipo.DERIVADOR && tipoDestino === NodoTipo.FIN) {
      throw new PreconditionFailedException(
        'Derivador no puede conectarse a fin'
      )
    }

    if (tipoOrigen !== NodoTipo.FORM && tipoDestino === NodoTipo.DERIVADOR) {
      throw new PreconditionFailedException(
        `Derivador solo puede tener como origen a un formulario`
      )
    }

    if (tipoOrigen === NodoTipo.INICIO) {
      if (tipoDestino !== NodoTipo.IOP && tipoDestino !== NodoTipo.FORM) {
        throw new PreconditionFailedException(
          'Inicio solo puede conectarse a interoperabilidad o formulario'
        )
      }
    }

    // Validar que formulario no tenga dos conexiones de tipo CONTINUAR solo si es camino OBSERVAR o RECHAZAR
    this.validarContidadConexiones(idOrigen, idDestino, tipoConexion)

    if (
      tipoConexion === ConexionTipo.RECHAZAR ||
      caminoOrigen === ConexionTipo.RECHAZAR
    ) {
      this.verificarNodosPosterioresPermitidos(idDestino, caminoOrigen, [
        NodoTipo.MENSAJERIA,
        NodoTipo.FIN,
      ])
    }

    if (
      tipoConexion === ConexionTipo.OBSERVAR ||
      caminoOrigen === ConexionTipo.OBSERVAR
    ) {
      const camino =
        tipoDestino === NodoTipo.FORM ? ConexionTipo.OBSERVAR : caminoDestino

      this.verificarNodosPosterioresPermitidos(idDestino, camino, [
        NodoTipo.FORM,
        NodoTipo.MENSAJERIA,
      ])
    }

    return true
  }

  public obtenerIdsNodosPosterioresPorCamino(
    idDestino: string,
    camino: string
  ): string[] {
    const nodoInicial = this.nodos.get(idDestino)
    if (!nodoInicial) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_NODE_GRAPH)
    }

    const resultado: string[] = []
    const visitados = new Set<string>()

    const dfs = (nodo: Nodo) => {
      if (visitados.has(nodo.obtenerIdNodo())) return
      visitados.add(nodo.obtenerIdNodo())
      resultado.push(nodo.obtenerIdNodo())

      const conexiones = nodo.obtenerConexiones()
      const siguientes = conexiones
        .filter((c) => c.obtenerDestino().obtenerCamino() === camino)
        .map((c) => c.obtenerDestino())

      if (siguientes.length === 0) return
      for (const siguiente of siguientes) {
        dfs(siguiente)
      }
    }

    dfs(nodoInicial)
    return resultado
  }

  public verificarNodosPosterioresPermitidos(
    idInicio: string,
    caminoOrigen: string,
    tiposPermitidos: string[]
  ): void {
    const nodoInicial = this.nodos.get(idInicio)
    if (!nodoInicial) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_NODE_GRAPH)
    }

    const visitados = new Set<string>()

    const dfs = (nodo: Nodo) => {
      if (visitados.has(nodo.obtenerIdNodo())) return
      visitados.add(nodo.obtenerIdNodo())

      const tipo = nodo.obtenerTipo()
      if (!tiposPermitidos.includes(tipo)) {
        throw new PreconditionFailedException(
          `Conexión no permitida con nodo de tipo ${tipo}.`
        )
      }

      for (const conexion of nodo.obtenerConexiones()) {
        const siguienteNodo = conexion.obtenerDestino()
        const mismoCamino = siguienteNodo.obtenerCamino() === caminoOrigen

        if (mismoCamino || !siguienteNodo.obtenerCamino()) {
          dfs(siguienteNodo)
        }
      }
    }

    dfs(nodoInicial)
  }

  public obtenerIdsNodosPosterioresHastaNodoFinal(
    idDestino: string,
    camino: string,
    validarFinal: boolean
  ): string[] {
    const nodoInicial = this.nodos.get(idDestino)
    if (!nodoInicial) {
      throw new PreconditionFailedException(Messages.NOT_FOUND_NODE_GRAPH)
    }

    const resultado: string[] = []
    const visitados = new Set<string>()

    const dfs = (nodo: Nodo) => {
      if (visitados.has(nodo.obtenerIdNodo())) return
      visitados.add(nodo.obtenerIdNodo())
      resultado.push(nodo.obtenerIdNodo())

      const conexiones = nodo.obtenerConexiones()
      const siguientes = conexiones
        .filter((c) => c.obtenerDestino().obtenerCamino() === camino)
        .map((c) => c.obtenerDestino())

      if (siguientes.length === 0 && validarFinal) {
        const conexionesUltimoNodo = nodo.obtenerConexiones()
        if (conexionesUltimoNodo.length > 0) {
          throw new PreconditionFailedException(`Conexión inválida`) // ultimo nodo tiene mas conexiones
        }
        return
      }

      if (siguientes.length === 0) {
        return
      }

      for (const siguiente of siguientes) {
        dfs(siguiente)
      }
    }

    dfs(nodoInicial)

    return resultado
  }
}
