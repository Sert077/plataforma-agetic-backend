import {
  ValidateBy,
  ValidationOptions,
  buildMessage,
  isURL,
} from 'class-validator'
import { ValidationMessageEnum } from './i18n/es.enum'

export const IS_VALID_URL = 'isValidUrl'

export function isValidUrl(value?: string | undefined): boolean {
  return value
    ? isURL(value, {
        require_protocol: true,
        require_valid_protocol: true,
        protocols: ['https', 'http'],
        allow_underscores: false,
      })
    : false
}

export function UrlValida(
  validationOptions?: ValidationOptions
): PropertyDecorator {
  return ValidateBy(
    {
      name: IS_VALID_URL,
      validator: {
        validate: (value): boolean => isValidUrl(value),
        defaultMessage: buildMessage(
          () => ValidationMessageEnum.URL_INVALIDA,
          validationOptions
        ),
      },
    },
    validationOptions
  )
}
