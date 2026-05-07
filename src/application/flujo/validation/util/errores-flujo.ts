import { Nodo } from '../../entity/nodo.entity'
import { ErrorNodo } from '../constant'

export class ErroresFlujo {
  private erroresNodo: ErrorNodo[]

  constructor() {
    this.erroresNodo = []
  }

  obtenerErroresFlujo() {
    return this.erroresNodo.map((errorNodo) => {
      return {
        ...errorNodo,
        errores: Array.from(errorNodo.errores),
      }
    })
  }

  agregarErrorNodo(nodo: Nodo) {
    return this.erroresNodo.push({
      idNodo: nodo.id,
      nombreNodo: nodo.nombre,
      tipoNodo: nodo.tipo,
      errores: new Set<string>(),
    } as ErrorNodo)
  }

  agregarErrorValidacion(nodo: Nodo, error: string) {
    let errorNodo = this.buscarErrorNodo(nodo.id)

    if (!errorNodo) {
      const index = this.agregarErrorNodo(nodo)
      errorNodo = this.erroresNodo[index - 1]
    }

    errorNodo.errores.add(error)
  }

  agregarErrorNodoFlujo() {
    return this.erroresNodo.push({
      idNodo: 'flujo',
      nombreNodo: 'Flujo',
      tipoNodo: 'flujo',
      errores: new Set<string>(),
    } as ErrorNodo)
  }

  agregarErrorFlujo(error: string) {
    let errorNodo = this.buscarErrorNodo('flujo')
    if (!errorNodo) {
      const index = this.agregarErrorNodoFlujo()
      errorNodo = this.erroresNodo[index - 1]
    }

    errorNodo.errores.add(error)
  }

  buscarErrorNodo(idNodo: string) {
    return this.erroresNodo.find((errorNodo) => errorNodo.idNodo === idNodo)
  }
}
