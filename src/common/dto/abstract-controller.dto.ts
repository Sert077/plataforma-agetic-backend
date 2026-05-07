import { BadRequestException } from '@nestjs/common'

import { SuccessResponseDto } from './success-response.dto'
import { SesionDto, SesionEntidadDto } from './sesion.dto'
import { Messages } from '../constants/response-messages'
import { LoggerService } from '@/core/logger'

const logger = LoggerService.getInstance()

type ListaCantidadType<T> = [Array<T>, number]

export abstract class AbstractController {
  makeResponse<T>(data: T, message: string): SuccessResponseDto<T> {
    const body = {
      finalizado: true,
      mensaje: message,
      datos: data,
    }
    logger.debug('[response] body = ', body)
    return body
  }

  success<T>(
    data: T,
    message = Messages.SUCCESS_DEFAULT
  ): SuccessResponseDto<T> {
    return this.makeResponse(data, message)
  }

  successList<T>(
    data: T,
    message = Messages.SUCCESS_LIST
  ): SuccessResponseDto<T> {
    return this.makeResponse(data, message)
  }

  successUpdate<T>(
    data: T,
    message = Messages.SUCCESS_UPDATE
  ): SuccessResponseDto<T> {
    return this.makeResponse(data, message)
  }

  successDelete<T>(
    data: T,
    message = Messages.SUCCESS_DELETE
  ): SuccessResponseDto<T> {
    return this.makeResponse(data, message)
  }

  successCreate<T>(
    data: T,
    message = Messages.SUCCESS_CREATE
  ): SuccessResponseDto<T> {
    return this.makeResponse(data, message)
  }

  successListRows<T>(
    data: ListaCantidadType<T>,
    message = Messages.SUCCESS_LIST
  ): SuccessResponseDto<{ total: number; filas: Array<T> }> {
    const [filas, total] = data
    return this.makeResponse({ total, filas }, message)
  }

  getUser(req) {
    if (req?.user?.id) {
      return req.user.id
    }
    throw new BadRequestException(
      `Es necesario que esté autenticado para consumir este recurso.`
    )
  }

  getRol(req) {
    if (req?.user?.idRol) {
      return req.user.idRol
    }
    throw new BadRequestException(
      `Es necesario que esté autenticado para consumir este recurso.`
    )
  }

  getNombreRol(req) {
    if (req?.user?.rol) {
      return req.user.rol
    }
    throw new BadRequestException(
      `Es necesario que esté autenticado para consumir este recurso.`
    )
  }

  getEntidad(req) {
    if (req?.user?.idEntidad) {
      return req.user.idEntidad
    } else {
      return null
    }
  }

  getEntidadObligatoria(req) {
    if (req?.user?.idEntidad) {
      return req.user.idEntidad
    }
    throw new BadRequestException(
      `Es necesario que pertenezca a una entidad para consumir este recurso.`
    )
  }

  getToken(req) {
    const token = req.rawHeaders.find((data: string) =>
      data.includes('Bearer ')
    )
    if (token) {
      return token.replace('Bearer ', '')
    }
    return null
  }

  getSesion(req) {
    return new SesionDto(
      this.getRol(req),
      this.getNombreRol(req),
      this.getUser(req),
      this.getEntidad(req)
    )
  }

  getSesionEntidad(req) {
    return new SesionEntidadDto(
      this.getRol(req),
      this.getNombreRol(req),
      this.getUser(req),
      this.getEntidad(req)!
    )
  }
}
