import { ValidateBy, ValidationOptions, buildMessage } from 'class-validator'
import { ValidationMessageEnum } from './i18n/es.enum'

export const IS_VALID_TOKEN = 'isValidToken'

export const isValidToken = (value: string): boolean => {
  const tokenRegex = /^[A-Za-z0-9\-_.]+$/
  if (!tokenRegex.test(value)) {
    return false
  }

  return true
}

export function IsValidToken(
  validationOptions?: ValidationOptions
): PropertyDecorator {
  return ValidateBy(
    {
      name: IS_VALID_TOKEN,
      constraints: [],
      validator: {
        validate: (value: any) => isValidToken(value),
        defaultMessage: buildMessage(
          () => ValidationMessageEnum.IS_VALID_TOKEN,
          validationOptions
        ),
      },
    },
    validationOptions
  )
}
