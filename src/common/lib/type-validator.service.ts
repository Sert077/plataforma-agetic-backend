import { Injectable } from '@nestjs/common'
import dayjs from 'dayjs'

@Injectable()
export class TypeValidatorService {
  static texto(valor: any): boolean {
    return typeof valor === 'string'
  }

  static numerico(valor: any): boolean {
    if (typeof valor === 'string' && valor.trim() === '') return false
    return !isNaN(Number(valor))
  }

  // Ante un null devuelve true ya que convierte null a 'null'
  static alfanumerico(valor: any): boolean {
    return /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s.,;!?(){}[\]'"@#$%&_\-+=]+$/.test(valor)
  }

  static fecha(valor: any) {
    try {
      if (valor && valor['$isDayjsObject']) {
        const date = dayjs(valor['$d'])
        return date.isValid()
      }
      return !isNaN(Date.parse(valor))
    } catch (error) {
      return false
    }
  }

  static hora(valor: any) {
    try {
      // Verifica que el valor esté en el formato HH:mm o HH:mm:ss
      const formatoHora = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/

      if (typeof valor === 'string' && formatoHora.test(valor)) {
        return true
      }

      return false
    } catch (error) {
      return false
    }
  }

  static email(valor: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(valor)
  }

  static enlace(valor: string): boolean {
    const enlaceRegex =
      /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/
    return enlaceRegex.test(valor)
  }

  static nroDocumento(valor: string): boolean {
    const nroDocumentoRegex = /^([0-9]{4,10})(?:(-[A-Za-z0-9]{2}){0,1})$/
    return nroDocumentoRegex.test(valor)
  }

  //Evalua una expresion regular personalizada
  static personalizado(valor: string, expresion: string): boolean {
    try {
      const regex = new RegExp(expresion)
      return regex.test(valor)
    } catch (e) {
      return false
    }
  }

  static check(valor: any): boolean {
    return (
      valor === true ||
      valor === false ||
      valor === 'true' ||
      valor === 'false' ||
      valor === 1 ||
      valor === 0
    )
  }

  static maxMin(
    validacion: { tipo: string; maximo: number; minimo: number },
    valor: string
  ): boolean {
    return (
      valor.length >= validacion.minimo && valor.length <= validacion.maximo
    )
  }

  static booleano(valor: any): boolean {
    return (
      valor === true || valor === false || valor === 'true' || valor === 'false'
    )
  }
}
