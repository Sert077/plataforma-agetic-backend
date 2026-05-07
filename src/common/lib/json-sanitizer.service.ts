import { BaseService } from '@/common/base'
import { Injectable } from '@nestjs/common'
import xss from 'xss'

// Configuración por defecto para xss
const xssOptions = {
  whiteList: {},
  stripIgnoreTag: false, //En false no filtra todo el HTML que no está en la lista blanca
  stripIgnoreTagBody: ['script'],
  escapeHtml: (html) => {
    const cleanedHtml = html.replace(/\s*(<=|>=|!=|==|<|>)\s*/g, '$1') // elimina los espacios antes y despues de los operadores
    if (
      cleanedHtml.includes('>') ||
      cleanedHtml.includes('<') ||
      cleanedHtml.includes('!=') ||
      cleanedHtml.includes('<=') ||
      cleanedHtml.includes('>=') ||
      cleanedHtml.includes('==')
    ) {
      return cleanedHtml // No escapar estos operadores
    }
    return html
  },
}

@Injectable()
export class SanitizacionJsonService extends BaseService {
  static sanitizarString(valor: string): string {
    return xss(valor, xssOptions)
  }

  static sanitizarJsonObject(objeto: any): any {
    if (typeof objeto === 'object' && objeto !== null) {
      Object.keys(objeto).forEach((key) => {
        if (typeof objeto[key] === 'string') {
          objeto[key] = this.sanitizarString(objeto[key])
        } else if (typeof objeto[key] === 'object') {
          this.sanitizarJsonObject(objeto[key])
        }
      })
    }
    return objeto
  }
}
