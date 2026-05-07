import { BaseService } from '@/common/base'
import { Messages } from '@/common/constants/response-messages'
import { Injectable, BadRequestException } from '@nestjs/common'
import { isURL } from 'class-validator'

@Injectable()
export class UrlValidacionService extends BaseService {
  constructor() {
    super()
  }

  static isValidUrl(value?: string): boolean {
    return value
      ? isURL(value, {
          require_protocol: true,
          require_valid_protocol: true,
          protocols: ['http', 'https'],
          allow_underscores: false,
        })
      : false
  }

  static validateUrls(urlBase: string, urlRecurso: string, urlEstado?: string) {
    this.validateUrl(urlBase)

    try {
      const completeUrlRecurso = new URL(urlRecurso, urlBase).toString()
      if (!this.isValidUrl(completeUrlRecurso)) {
        throw new BadRequestException(Messages.INVALID_SOURCE_URL)
      }
    } catch (error) {
      throw new BadRequestException(Messages.INVALID_SOURCE_URL)
    }

    if (urlEstado) {
      try {
        const completeUrlEstado = new URL(urlEstado, urlBase).toString()
        if (!this.isValidUrl(completeUrlEstado)) {
          throw new BadRequestException(Messages.INVALID_STATUS_URL)
        }
      } catch (error) {
        throw new BadRequestException(Messages.INVALID_STATUS_URL)
      }
    }
  }

  static validateUrl(url: string) {
    if (!this.isValidUrl(url)) {
      throw new BadRequestException(Messages.INVALID_BASE_URL)
    }
  }
}
