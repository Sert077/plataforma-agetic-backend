import { BadRequestException, NotFoundException } from '@nestjs/common'

import { Messages } from '../constants/response-messages'
import { RolEnum } from '@/core/authorization/rol.enum'
import { SesionDto } from '../dto/sesion.dto'
import { IncomingMessage } from 'http'

function getUser(req) {
  if (req?.user?.id) {
    return req.user.id
  }
  throw new BadRequestException(
    `Es necesario que esté autenticado para consumir este recurso.`
  )
}

function getRol(req) {
  if (req?.user?.idRol) {
    return req.user.idRol
  }
  throw new BadRequestException(
    `Es necesario que esté autenticado para consumir este recurso.`
  )
}

function getNombreRol(req) {
  if (req?.user?.rol) {
    return req.user.rol
  }
  throw new BadRequestException(
    `Es necesario que esté autenticado para consumir este recurso.`
  )
}

function getEntidad(req) {
  if (req?.user?.idEntidad) {
    return req.user.idEntidad
  } else {
    return null
  }
}

function getSesion(req) {
  return new SesionDto(
    getRol(req),
    getNombreRol(req),
    getUser(req),
    getEntidad(req)
  )
}

function validarRequestAdministradorUnidad(request: Request) {
  const sesion = getSesion(request)
  if (sesion.nombreRol !== RolEnum.ADMINISTRADOR_UNIDAD && !sesion.idEntidad)
    throw new NotFoundException(Messages.EXCEPTION_UNAUTHORIZED)
}

function validarRequestAdministradorEntidad(request: Request) {
  const sesion = getSesion(request)
  if (sesion.nombreRol !== RolEnum.ADMINISTRADOR_ENTIDAD && !sesion.idEntidad)
    throw new NotFoundException(Messages.EXCEPTION_UNAUTHORIZED)
}

function validarRequestAdministradorPlataforma(request: Request) {
  const sesion = getSesion(request)
  if (
    sesion.nombreRol !== RolEnum.ADMINISTRADOR_PLATAFORMA ||
    sesion.idEntidad !== null
  )
    throw new NotFoundException(Messages.EXCEPTION_UNAUTHORIZED)
}

export function SesionAdministradorUnidad() {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value

    // Redefinimos la función original
    descriptor.value = function (...args: any[]) {
      // Buscamos algun parametro de tipo IncomingMessage
      let requestParam
      for (const parametro of args) {
        if (parametro instanceof IncomingMessage) {
          requestParam = parametro
        }
      }
      // Verificamos que el primer argumento sea de tipo IncomingMessage
      if (!requestParam) {
        throw new Error(
          `Debe existir un parámetro de tipo IncomingMessage [Request] en la funcion ${propertyKey}.`
        )
      }

      // Ejecutamos la función de callback pasando el mismo SesionDto
      validarRequestAdministradorUnidad(requestParam)

      // Llamamos a la función original
      const result = originalMethod.apply(this, args)
      return result
    }

    return descriptor
  }
}

export function SesionAdministradorEntidad() {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value
    descriptor.value = function (...args: any[]) {
      let requestParam
      for (const parametro of args) {
        if (parametro instanceof IncomingMessage) {
          requestParam = parametro
        }
      }
      if (!requestParam) {
        throw new Error(
          `Debe existir un parámetro de tipo IncomingMessage [Request] en la funcion ${propertyKey}.`
        )
      }
      validarRequestAdministradorEntidad(requestParam)
      const result = originalMethod.apply(this, args)
      return result
    }
    return descriptor
  }
}

export function SesionAdministradorPlataforma() {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value
    descriptor.value = function (...args: any[]) {
      let requestParam
      for (const parametro of args) {
        if (parametro instanceof IncomingMessage) {
          requestParam = parametro
        }
      }
      if (!requestParam) {
        throw new Error(
          `Debe existir un parámetro de tipo IncomingMessage [Request] en la funcion ${propertyKey}.`
        )
      }
      validarRequestAdministradorPlataforma(requestParam)
      const result = originalMethod.apply(this, args)
      return result
    }
    return descriptor
  }
}
