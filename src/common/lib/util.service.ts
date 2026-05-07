import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { validate } from 'class-validator'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc' // Plugin para manejar UTC
import timezone from 'dayjs/plugin/timezone'
import { BODY_LIMIT_REQUEST } from '../constants'
import forge from 'node-forge'
dayjs.extend(utc)
dayjs.extend(timezone)

@Injectable()
export class UtilService {
  /**
   * Devuelve una expresión SQL para validar el campo estado de un modelo
   * @param items {object} Conjunto de valores.
   * @returns {string} expresión SQL
   * @example
   * enum PersonaEstadoEnum {
   *   ACTIVO = 'ACTIVO',
   *   INACTIVO = 'INACTIVO',
   * }
   * const expression = UtilService.buildCheck(PersonaEstadoEnum)
   * // expression = "_estado IN ('ACTIVO', 'INACTIVO')"
   */
  static buildStatusCheck(items: object = {}): string {
    return UtilService.buildCheck('_estado', items)
  }

  /**
   * Devuelve una expresión SQL para validar tipos enumerados (Se utiliza con el decorador `@Check()`)
   * @param field {string} Nombre del campo de la tabla (tal y como se encuentra definido en la base de datos)
   * @param items {object} Conjunto de valores.
   * @returns {string} expresión SQL
   * @example
   * enum PersonaTipoDocumentoEnum {
   *   CI = 'CI',
   *   PASAPORTE = 'PASAPORTE',
   * }
   * const expression = UtilService.buildCheck('tipo_documento', PersonaTipoDocumentoEnum)
   * // expression = "tipo_documento IN ('CI', 'PASAPORTE')"
   * @example
   * const PersonaTipoDocumento = {
   *   CI: 'CI',
   *   PASAPORTE: 'PASAPORTE',
   * }
   * const expression = UtilService.buildCheck('tipo_documento', PersonaTipoDocumento)
   * // expression = "tipo_documento IN ('CI', 'PASAPORTE')"
   */
  static buildCheck(field: string, items: object = {}): string {
    const values = Object.keys(items).map((k) => items[k])
    if (values.length === 0) {
      throw new Error('[buildCheck] Debe especificarse al menos un item')
    }
    return `${field} IN ('${values.join(`','`)}')`
  }

  /**
   * Para validar y mostrar errores de un dto, transformed = plainToInstance(Dto, value)
   * @param transformed transformed
   */
  static async validacionDto(transformed: any) {
    const validation = await validate(transformed, {
      whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
    })
    if (validation.length > 0) {
      const errores: string[] = []
      validation.forEach((validacion) => {
        if (validacion.constraints) {
          for (const key in validacion.constraints) {
            if (
              Object.prototype.hasOwnProperty.call(validacion.constraints, key)
            ) {
              errores.push(validacion.constraints[key])
            }
          }
        }
        validacion.children?.forEach((error) => {
          for (const key in error.constraints) {
            errores.push(`${validacion.property} -> ${error.constraints[key]}`)
          }
        })
      })
      throw new NotFoundException(
        `ERROR EN LA CONSISTENCIA DE DATOS: ${errores}`
      )
    }
  }

  static formatearFechaIso(fecha) {
    const parsedDate = dayjs(fecha, 'DD/MM/YYYY, HH:mm:ss')
    const boliviaDate = parsedDate.tz('America/La_Paz')
    return boliviaDate.toISOString()
  }

  static formatearFechaFormat(fecha, format: string) {
    const parsedDate = dayjs(fecha, 'DD/MM/YYYY, HH:mm:ss')
    const boliviaDate = parsedDate.tz('America/La_Paz')
    return boliviaDate.format(format)
  }

  /**
   * Para validar el tamaño del cuerpo del request
   * @param body Cuerpo de la petición
   */
  static validacionTamanoCuerpoPeticion(body: any): boolean {
    const limit = BODY_LIMIT_REQUEST * (1024 * 1024)
    const bodySize = new Blob([JSON.stringify(body)]).size
    if (bodySize > limit) {
      return false
    }
    return true
  }

  /**
   * Valida un certificado .p12 y verifica si está expirado
   * @param {Buffer} p12Buffer - Buffer del archivo .p12
   * @param {string} password - Contraseña del certificado
   * @returns {Object} Información del certificado y estado de validación
   */
  static validarCertificadoP12(p12Buffer: Buffer, password: string) {
    // Convertir buffer a formato forge
    const p12Der = forge.util.decode64(p12Buffer.toString('base64'))
    const p12Asn1 = forge.asn1.fromDer(p12Der)

    // Decodificar el archivo P12
    const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, password)

    // Obtener los bags de certificados
    const certBags = p12.getBags({ bagType: forge.pki.oids.certBag })
    if (
      !certBags[forge.pki.oids.certBag] ||
      certBags[forge.pki.oids.certBag].length === 0
    ) {
      throw new Error('No se encontraron certificados en el archivo .p12')
    }

    // Obtener el primer certificado
    const cert = certBags[forge.pki.oids.certBag][0].cert

    // Obtener fechas de validez
    const notAfter = cert.validity.notAfter
    const now: any = new Date()

    // Validar estado del certificado
    const isExpired = now > notAfter

    if (isExpired) {
      throw new PreconditionFailedException(
        `El certificado expiró el ${notAfter.toLocaleDateString()}, verifique e intente nuevamente`
      )
    }
    return true
  }
}
