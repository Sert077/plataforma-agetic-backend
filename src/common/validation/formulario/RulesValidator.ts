import { TipoCampo } from '@/application/entidad/constants'

export const typeCampo = {
  [TipoCampo.TEXTO]: 'string',
  [TipoCampo.AREA_TEXTO]: 'string',
  [TipoCampo.NUMERO]: 'number',
  [TipoCampo.FECHA]: 'string',
  [TipoCampo.ARCHIVO]: 'string',
  [TipoCampo.HORA]: 'string',
  [TipoCampo.CHECK]: 'boolean',
}

export interface ValidationRule {
  type?: { value: 'string' | 'number' | 'boolean' | 'object'; message?: string }
  required?: string
  minLength?: { value: number; message?: string }
  maxLength?: { value: number; message?: string }
  min?: { value: number; message?: string }
  max?: { value: number; message?: string }
  pattern?: { value: RegExp; message?: string }
  validate?: () => string | undefined
}

export class RulesValidator {
  static validate(value: any, rules: ValidationRule): string[] {
    const errores: string[] = []

    const valorAsignado =
      value !== null &&
      value !== undefined &&
      value !== '' &&
      (!Array.isArray(value) || value.length > 0)

    const {
      type,
      required,
      min,
      max,
      minLength,
      maxLength,
      pattern,
      validate,
    } = rules

    if (required && !valorAsignado) {
      errores.push(required)
      return errores
    }

    if (!required && !valorAsignado) {
      return errores
    }

    if (type && typeof value !== type.value) {
      errores.push(type.message ?? `Debe ser de tipo ${type.value}`)
      return errores
    }

    if (min && typeof value === 'number' && value < min.value) {
      errores.push(min.message ?? `Valor mínimo ${min.value}`)
    }

    if (max && typeof value === 'number' && value > max.value) {
      errores.push(max.message ?? `Valor máximo ${max.value}`)
    }

    if (
      minLength &&
      typeof value === 'string' &&
      value.length < minLength.value
    ) {
      errores.push(minLength.message ?? `Mínimo ${minLength.value} caracteres`)
    }

    if (
      maxLength &&
      typeof value === 'string' &&
      value.length > maxLength.value
    ) {
      errores.push(maxLength.message ?? `Máximo ${maxLength.value} caracteres`)
    }

    if (pattern && typeof value === 'string' && !pattern.value.test(value)) {
      errores.push(pattern.message ?? 'No cumple con el formato esperado')
    }

    if (typeof validate === 'function') {
      const errorMsg = validate()
      if (errorMsg) errores.push(errorMsg)
    }

    return errores
  }
}

export function crearReglasNumero(config?: {
  minimo?: number
  maximo?: number
}) {
  const reglas: Record<string, any> = {}

  if (config?.minimo) {
    reglas.min = {
      value: config.minimo,
      message: `Valor mínimo ${config.minimo}`,
    }
  }

  if (config?.maximo) {
    reglas.max = {
      value: config.maximo,
      message: `Valor máximo ${config.maximo}`,
    }
  }

  return reglas
}

export function crearReglasTexto(config?: {
  minimo?: number
  maximo?: number
}) {
  const reglas: Record<string, any> = {}

  if (config?.minimo) {
    reglas.minLength = {
      value: config.minimo,
      message: `Mínimo ${config.minimo} caracteres`,
    }
  }

  if (config?.maximo) {
    reglas.maxLength = {
      value: config.maximo,
      message: `Máximo ${config.maximo} caracteres`,
    }
  }

  return reglas
}
