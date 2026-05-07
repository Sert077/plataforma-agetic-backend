import { Injectable } from '@nestjs/common'

@Injectable()
export class JSONService {
  /**
   * Método para buscar un parámetro dentro de una estructura JSON
   * @param obj objeto JSON para realizar la búsqueda
   * @param param parámetro
   */
  static buscarParametro(obj: any, param: string) {
    for (const key in obj) {
      const value = obj[key]

      if (param === key) {
        return value
      }
      if (typeof value === 'object' && !Array.isArray(value)) {
        const y = JSONService.buscarParametro(value, param)
        if (y !== null) return y
      }
      if (Array.isArray(value)) {
        for (let i = 0; i < value.length; ++i) {
          const x = JSONService.buscarParametro(value[i], param)
          if (x !== null) return x
        }
      }
    }
    return null
  }

  /**
   * Método para buscar los valores de un parámetro dentro de un objeto JSON
   * @param obj objeto JSON para realizar la búsqueda
   * @param param parámetro
   */
  static buscarParametros(obj: any, param: string) {
    const resultados: any = []
    function buscar(obj) {
      if (Array.isArray(obj)) {
        for (const item of obj) {
          buscar(item)
        }
      } else if (typeof obj === 'object' && obj !== null) {
        for (const key in obj) {
          if (key === param) {
            resultados.push(obj[key])
          }
          if (typeof obj[key] === 'object') {
            buscar(obj[key])
          }
        }
      }
    }
    buscar(obj)
    return resultados
  }
}
