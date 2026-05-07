import { Injectable, NotFoundException } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { EntityManager } from 'typeorm'
import { firstValueFrom } from 'rxjs'
import { map } from 'rxjs/operators'
import dayjs from 'dayjs'

import { ExternalServiceException } from '@/common/exceptions'
import { PersonaDto } from '@/core/usuario/dto/persona.dto'
import { TipoDocumento } from '@/common/constants'
import { IOPService } from '../iop.service'
import { BaseService } from '@/common/base'

// Respuestas códigos SEGIP
enum CodigoResSegipEnum {
  NO_PROCESADO = '0', // No se realizo la búsqueda
  NO_ENCONTRADO = '1', // No se encontró el registro [persona o documento]
  ENCONTRADO = '2', // Encontrado
  MULTIPLICIDAD = '3', // Se encontró más de un registro [persona o documento]
  OBSERVADO = '4', // Registro con observación
}

// Respuestas códigos datos contrastación
enum EstadosDatosEnum {
  NO_CORRESPONDE = 0, // Dato no coincide
}

@Injectable()
export class SegipService extends BaseService {
  constructor(
    private readonly httpService: HttpService,
    private readonly iopServices: IOPService
  ) {
    super()
  }

  /**
   * @title Contrastación
   * @description Método para verificar si la información de una persona coincide con un registro en el SEGIP
   * @param datosPersona Objeto de datos con la información de la persona
   * @param retornarPrimerError Bandera para retornar solo el primer error en contrastación
   */
  async contrastar(datosPersona: PersonaDto, retornarPrimerError = true) {
    try {
      const urlContrastacion = encodeURI(`/v2/personas/contrastacion`)
      const { tipoDocumento } = datosPersona
      const respuesta = await firstValueFrom(
        this.httpService
          .get(urlContrastacion, {
            params: {
              tipo_persona:
                tipoDocumento && tipoDocumento === TipoDocumento.CIE ? 2 : 1,
              lista_campo: JSON.stringify(this.armarDatosPersona(datosPersona)),
            },
          })
          .pipe(map((response) => response.data))
      )

      const resultado = respuesta.ConsultaDatoPersonaContrastacionResult

      if (!resultado) {
        return Promise.reject(Error('Error en conexión con servicio'))
      }

      if (
        resultado.CodigoRespuesta !== CodigoResSegipEnum.ENCONTRADO &&
        [
          CodigoResSegipEnum.NO_PROCESADO,
          CodigoResSegipEnum.NO_ENCONTRADO,
          CodigoResSegipEnum.MULTIPLICIDAD,
          CodigoResSegipEnum.OBSERVADO,
        ].includes(resultado.CodigoRespuesta)
      ) {
        return this.armarRespuesta(false, resultado.DescripcionRespuesta)
      }

      const datosRespuesta = JSON.parse(resultado.ContrastacionEnFormatoJson)

      const observaciones = this.procesarRespuesta(
        datosRespuesta,
        retornarPrimerError
      )

      const exito = observaciones.length === 0

      const mensaje = exito
        ? resultado.DescripcionRespuesta
        : `No coincide ${observaciones.join(', ')}`

      return this.armarRespuesta(exito, mensaje)
    } catch (error) {
      const mensaje = `Ocurrió un problema al contrastar los datos de la persona`
      const metadata = { datosPersona, retornarPrimerError }
      throw new ExternalServiceException(
        'SEGIP:CONTRASTACION',
        error,
        mensaje,
        metadata
      )
    }
  }

  armarDatosPersona(datosPersona: PersonaDto) {
    const datosCampos = {
      Complemento: '',
      NumeroDocumento: datosPersona.nroDocumento,
      Nombres: datosPersona.nombres,
      PrimerApellido: datosPersona.primerApellido || '--',
      SegundoApellido: datosPersona.segundoApellido || '--',
      FechaNacimiento: dayjs(datosPersona.fechaNacimiento).format('DD/MM/YYYY'),
      ComplementoVisible: '0',
    }
    if (datosPersona.nroDocumento.includes('-')) {
      datosCampos.NumeroDocumento =
        datosPersona.nroDocumento.split('-').shift() ?? ''
      datosCampos.Complemento = datosPersona.nroDocumento.split('-').pop() ?? ''
      datosCampos.ComplementoVisible = '1'
    }
    return datosCampos
  }

  procesarRespuesta(respuesta, retornarPrimerError) {
    const datosIncorrectos: Array<string> = []
    if (respuesta?.NumeroDocumento === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Número de documento')
    }
    if (respuesta?.Complemento === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Complemento')
    }
    if (respuesta?.Nombres === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Nombre(s)')
    }
    if (respuesta?.PrimerApellido === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Primer Apellido')
    }
    if (respuesta?.SegundoApellido === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Segundo Apellido')
    }
    if (respuesta?.FechaNacimiento === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Fecha de Nacimiento')
    }
    if (respuesta?.ComplementoVisible === EstadosDatosEnum.NO_CORRESPONDE) {
      datosIncorrectos.push('Complemento Visible')
    }
    if (datosIncorrectos.length > 0) {
      return retornarPrimerError ? [datosIncorrectos[0]] : datosIncorrectos
    }
    return []
  }

  armarRespuesta(
    exito: boolean,
    mensaje: string,
    resultado?: any
  ): { finalizado: boolean; mensaje: string; datos?: any } {
    const respuesta: { finalizado: boolean; mensaje: string; datos?: any } = {
      finalizado: exito,
      mensaje: mensaje,
    }
    if (resultado)
      respuesta.datos = {
        ...resultado,
      }
    return respuesta
  }

  async contrastarUsuario(
    datosPersona: PersonaDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    try {
      const urlContrastacion = encodeURI(`/v2/personas/contrastacion`)
      const tipoDocumento = datosPersona.tipoDocumento
      const respuesta = await firstValueFrom(
        this.httpService
          .get(urlContrastacion, {
            params: {
              tipo_persona:
                tipoDocumento && tipoDocumento === TipoDocumento.CIE ? 2 : 1,
              lista_campo: JSON.stringify(this.armarDatosPersona(datosPersona)),
            },
          })
          .pipe(map((response) => response.data))
      )
      const resultado = respuesta.ConsultaDatoPersonaContrastacionResult
      if (!resultado) return Promise.reject(Error('Error al recuperar datos'))
      const respuestaArmada = this.validarRespuesta(resultado)
      const iop = await this.iopServices.crear(
        {
          servicio: 'SEGIP',
          endpoint: '/v2/personas/contrastacion',
          entrada: datosPersona,
          respuesta: respuestaArmada,
        },
        usuarioAuditoria,
        transaccion
      )
      return { ...respuestaArmada, iop: iop.id }
    } catch (error) {
      let mensaje: string
      if (error instanceof NotFoundException) {
        mensaje = error.message
      } else {
        mensaje = `Ocurrió un problema al contrastar los datos de la persona`
      }
      throw new NotFoundException(mensaje)
    }
  }

  obtenerParametros(datosPersona: PersonaDto) {
    const tipoDocumento = datosPersona.tipoDocumento
    return {
      tipo_persona:
        tipoDocumento && tipoDocumento === TipoDocumento.CIE ? 2 : 1,
      lista_campo: JSON.stringify(this.armarDatosPersona(datosPersona)),
    }
  }

  validarRespuesta(resultado) {
    let exito: boolean = false
    let mensaje: string
    switch (resultado.CodigoRespuesta) {
      case CodigoResSegipEnum.MULTIPLICIDAD:
        mensaje = `Se encontraron más de un registro de la persona en el Sistema del SEGIP`
        break
      case CodigoResSegipEnum.OBSERVADO:
        mensaje = `Se encontró un registro con observación de la persona en el Sistema del SEGIP`
        break
      case CodigoResSegipEnum.NO_PROCESADO:
        mensaje = `No se realizó la búsqueda en el sistema del SEGIP. Revisa e intenta nuevamente`
        break
      case CodigoResSegipEnum.NO_ENCONTRADO:
        mensaje = `Los datos de la persona no se encuentra registrada en el Sistema del SEGIP. Revisa e intenta nuevamente`
        break
      case CodigoResSegipEnum.ENCONTRADO: {
        const observaciones = this.procesarRespuesta(
          JSON.parse(resultado.ContrastacionEnFormatoJson),
          true
        )
        exito = observaciones.length === 0
        mensaje = exito
          ? `Los datos de la persona se han validado correctamente con el registro en SEGIP.`
          : `Los datos proporcionados no corresponden a una persona en los registros del SEGIP`
        break
      }
      default:
        mensaje = `Ocurrió un problema al contrastar los datos de la persona`
        break
    }

    if (!exito) throw new NotFoundException(mensaje)
    return this.armarRespuesta(exito, mensaje, resultado)
  }
}
