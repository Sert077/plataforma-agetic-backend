import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { EMPTY_STRING } from '../constants'
import { PreconditionFailedException } from '@nestjs/common'
dayjs.extend(customParseFormat)

export const formatoNoEstandar = ['DD/MM/YYYY', 'DD-MM-YYYY']
const formatosSoportados = [
  'DD/MM/YYYY',
  'DD-MM-YYYY',
  'YYYY-MM-DD',
  'YYYY-MM-DD HH:mm:ss',
  'YYYY-MM-DDTHH:mm:ssZ',
  'YYYY-MM-DDTHH:mm:ss.SSSZ',
  'YYYY-MM-DDTHH:mm:ss.SSS[Z]',
]

export function formatDate(dateString: string, format: string): string {
  if (!dateString) return EMPTY_STRING

  const formatoSoportado = formatosSoportados.find((fp) =>
    dayjs(dateString, fp, true).isValid()
  )

  if (!formatoSoportado) {
    throw new PreconditionFailedException(
      `Formato de fecha no soportado ${dateString}`
    )
  }

  return dayjs(dateString, formatoSoportado).format(format)
}

function looksLikeAUrl(value: string): boolean {
  return /^https?:\/\/\S+$/i.test(value)
}

export function isValidDate(value: string): boolean {
  // Necesario, ya que dayjs reconoce algunos numeros como fecha
  if (!isNaN(Number(value))) {
    return false
  }

  // Necesario, ya que dayjs reconoce algunos url como fecha
  if (looksLikeAUrl(value)) {
    return false
  }

  const esFormatoValido = formatosSoportados.some((format) =>
    dayjs(value, format, true).isValid()
  )

  return esFormatoValido
}

export function isValidTime(timeString: string): boolean {
  return dayjs(timeString, ['HH:mm', 'HH:mm:ss'], true).isValid()
}

export function formatTime(timeString: string, format: string): string {
  return dayjs(timeString, 'HH:mm').format(format)
}

export const validarFecha = (date: any) => {
  return isValidDate(date)
}
