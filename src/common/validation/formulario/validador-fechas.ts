import { ValidacionConfigDto } from '@/application/entidad/dtos'
import dayjs from 'dayjs'

const DATE_FORMAT = 'YYYY-MM-DD'

const validadorFechas: Record<
  string,
  (valor: string, config: ValidacionConfigDto) => string | undefined
> = {
  rangoEdades: validarRangoEdad,
  fechaPasada: validarFechaPasada,
  fechaFutura: validarFechaFutura,
}

export const obtenerValidadorFecha = (
  valor: string,
  config: ValidacionConfigDto
) => {
  const validadorFecha = validadorFechas[config?.nombre] || validarFormato
  return () => validadorFecha(valor, config)
}

export const validarFechaFormato = (date: string, format: string) => {
  return dayjs(dayjs(date).format(format), format, true).isValid()
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function validarFormato(valor: string, config: ValidacionConfigDto) {
  if (valor && !validarFechaFormato(valor, DATE_FORMAT)) {
    return 'La fecha no es válida'
  }
}

function validarRangoEdad(valor: string, config: ValidacionConfigDto) {
  if (!valor) return undefined

  if (valor && !validarFechaFormato(valor, DATE_FORMAT)) {
    return 'La fecha no es válida'
  }

  const fechaActual = dayjs()
  const fechaNacimiento = dayjs(valor)
  const edad = fechaActual.diff(fechaNacimiento, 'year')

  if (fechaNacimiento.isAfter(fechaActual)) {
    return 'Fecha de nacimiento invalida'
  }

  if (config.edadMax && edad > config.edadMax) {
    return `Edad máxima ${config.edadMax} años`
  }

  if (config.edadMin && edad < config.edadMin) {
    return `Edad mínima ${config.edadMin} años`
  }
}

function validarFechaPasada(valor?: string) {
  if (valor && !validarFechaFormato(valor, DATE_FORMAT)) {
    return 'La fecha no es válida'
  }

  const fechaEntrada = dayjs(valor)
  const fechaActual = dayjs().subtract(1, 'day')
  const esFechaPasada = fechaEntrada.isBefore(fechaActual)
  if (valor && !esFechaPasada) {
    return 'Fecha futura no permitida'
  }
}

function validarFechaFutura(valor?: string) {
  if (valor && !validarFechaFormato(valor, DATE_FORMAT)) {
    return 'La fecha no es válida'
  }

  const fechaEntrada = dayjs(valor)
  const fechaActual = dayjs().format(DATE_FORMAT)
  const esFechaFutura =
    fechaEntrada.isAfter(fechaActual) || fechaEntrada.isSame(fechaActual)
  if (valor && !esFechaFutura) {
    return 'Fecha pasada no permitida'
  }
}
