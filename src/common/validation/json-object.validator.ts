import { buildMessage, ValidateBy, ValidationOptions } from 'class-validator'
import { ValidationMessageEnum } from './i18n/es.enum'

export const IS_JSON_OBJECT = 'isJsonObject'

export function isJsonObject(value: any): boolean {
  try {
    JSON.stringify(value)
    return true
  } catch (e) {
    return false
  }
}

export function IsJsonObject(
  validationOptions?: ValidationOptions
): PropertyDecorator {
  return ValidateBy(
    {
      name: IS_JSON_OBJECT,
      constraints: [],
      validator: {
        validate: (value): boolean => isJsonObject(value),
        defaultMessage: buildMessage(
          () => ValidationMessageEnum.IS_JSON_OBJECT,
          validationOptions
        ),
      },
    },
    validationOptions
  )
}
