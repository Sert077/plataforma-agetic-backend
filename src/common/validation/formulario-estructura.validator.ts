import { Campos } from '@/application/flujo/constant'
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator'

const EXTENSIONES_VALIDAS_POR_TIPO: Record<string, string[]> = {
  DOCUMENTOS: ['pdf', 'csv', 'odt', 'ods', 'odp'],
  IMAGENES: ['svg', 'png', 'jpg'],
}

const UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/

@ValidatorConstraint({ name: 'extensionesValidasPorTipo', async: false })
export class ExtensionesValidasPorTipo implements ValidatorConstraintInterface {
  validate(value: string[], args: ValidationArguments) {
    const object: any = args.object
    const tipo = object.tipo

    if (!tipo || !EXTENSIONES_VALIDAS_POR_TIPO[tipo]) return false

    const extensionesValidas = EXTENSIONES_VALIDAS_POR_TIPO[tipo]
    return value.every((ext) => extensionesValidas.includes(ext))
  }

  defaultMessage(args: ValidationArguments) {
    const object: any = args.object
    const tipo = object.tipo
    const extensiones = EXTENSIONES_VALIDAS_POR_TIPO[tipo] || []

    return `Extensiones permitidas para ${tipo}: ${extensiones.join(', ')}`
  }
}

export function IsValorDefectoValido(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValorDefectoValido',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const tipo = (args.object as any).tipo
          switch (tipo) {
            case Campos.TEXTO:
            case Campos.AREA_TEXTO:
            case Campos.FECHA:
            case Campos.HORA:
            case Campos.TITULO:
            case Campos.ENLACE:
            case Campos.INFORMACION:
              return typeof value === 'string'
            case Campos.NUMERO:
              return typeof value === 'number' || typeof value === 'string'
            case Campos.CHECK:
              return typeof value === 'boolean'
            case Campos.IMAGEN:
            case Campos.LOGO:
              return typeof value === 'string' && UUID_REGEX.test(value)
            case Campos.SELECCION:
              return (
                (Array.isArray(value) &&
                  value.every((v) => typeof v === 'string')) ||
                typeof value === 'string'
              )
            default:
              return true
          }
        },
        defaultMessage(args: ValidationArguments) {
          return `valorDefecto no es válido para el tipo '${(args.object as any).tipo}'`
        },
      },
    })
  }
}
