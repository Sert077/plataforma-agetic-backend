import { Injectable } from '@nestjs/common'

import { PeticionService } from './peticion.service'

import { BaseService } from '@/common/base'
import { CategoriaPeticion } from '@/common/constants'
import { mapearObjeto, obtenerLista } from '@/common/utils/mapper'
import { EntityManager } from 'typeorm'
import { IOPDto } from '@/core/external-services/iop/iop.dto'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { generarRutaDinamica } from '../util/peticion'
import { PeticionAccionDto, PeticionOpcionesDto } from '../dtos'
import { IopConfig } from '../dtos/peticion.dto'
import { Peticion } from '../entity'
import { TipoPeticionEnum } from '../constants'
import { DataIntegrity } from './validacion/util/integridad-datos'

@Injectable()
export class FormPeticionService extends BaseService {
  constructor(
    private readonly peticionService: PeticionService,
    private readonly iopService: IOPService
  ) {
    super()
  }

  async obtenerOpcionesDinamicas(
    idPeticion: string,
    request: PeticionOpcionesDto
  ) {
    const peticion = await this.peticionService.obtenerPorId(idPeticion)

    const esCifrado = peticion.tipo === TipoPeticionEnum.CIFRADO

    if (esCifrado) {
      return await this.obtenerOpcionesCifrado(peticion, request)
    } else {
      return await this.obtenerOpcionesNormal(peticion, request)
    }
  }

  async obtenerOpcionesNormal(
    peticion: Peticion,
    request: PeticionOpcionesDto
  ) {
    const respuesta = await this.peticionService.ejecutarServicio(
      peticion.idEntidad,
      {
        codigo: peticion.codigo,
        url: `${peticion.urlBase}${peticion.urlRecurso ?? ''}`,
        metodo: peticion.metodo,
        encabezados: peticion.encabezados,
        parametros: request.parametros,
        parametrosRuta: request.parametrosRuta,
      }
    )

    const rutaLista = peticion.configuracion.rutaListaOrigen
    const mapeoConfig = peticion.configuracion.mapeoConfig

    const respuestaEsArray = Array.isArray(respuesta)

    const lista = obtenerLista(
      respuestaEsArray ? { respuesta } : respuesta,
      rutaLista
    )

    const esArray = Array.isArray(lista)

    let opciones: any[] = []

    if (esArray) {
      opciones = lista?.map((obj) => mapearObjeto(obj, mapeoConfig))
    }

    return opciones
  }

  async obtenerOpcionesCifrado(
    peticion: Peticion,
    request: PeticionOpcionesDto
  ) {
    const iop = peticion.configuracion.iop as IopConfig

    const url = `${peticion.urlBase}${peticion.urlRecurso ?? ''}`

    const respuesta = await this.peticionService.ejecutarServicioCifrado(
      peticion.idEntidad,
      {
        codigo: peticion.codigo,
        url,
        metodo: peticion.metodo,
        encabezados: peticion.encabezados,
        parametros: request.parametros,
        parametrosRuta: request.parametrosRuta,
        ref: request.ref ? request.ref : iop.ref,
        llaves: {
          llavePublicaPublicador: iop.llavePublicaPublicador.value,
          llavePrivadaConsumidor: iop.llavePrivadaConsumidor.value,
        },
      }
    )

    const rutaLista = peticion.configuracion.rutaListaOrigen
    const mapeoConfig = peticion.configuracion.mapeoConfig

    const respuestaEsArray = Array.isArray(respuesta)

    const lista = obtenerLista(
      respuestaEsArray ? { respuesta } : respuesta,
      rutaLista
    )

    const esArray = Array.isArray(lista)

    let opciones: any[] = []

    if (esArray) {
      opciones = lista?.map((obj) => mapearObjeto(obj, mapeoConfig))
    }

    return opciones
  }

  async ejecutarAccionDinamica(
    idPeticion: string,
    request: PeticionAccionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const peticion = await this.peticionService.obtenerPorId(
      idPeticion,
      transaccion
    )

    const esCifrado = peticion.tipo === TipoPeticionEnum.CIFRADO

    if (esCifrado) {
      return this.ejecutarAccionCifrado(
        peticion,
        request,
        usuarioAuditoria,
        transaccion
      )
    } else {
      return this.ejecutarAccionNormal(
        peticion,
        request,
        usuarioAuditoria,
        transaccion
      )
    }
  }

  async ejecutarAccionNormal(
    peticion: Peticion,
    request: PeticionAccionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const mensajes = peticion.configuracion.mensajes

    const esServicioInterno = peticion.tipo === 'INTERNO'

    const url = `${peticion.urlBase}${peticion.urlRecurso ?? ''}`

    const respuesta = await this.peticionService.ejecutarServicio(
      peticion.idEntidad,
      {
        codigo: peticion.codigo,
        url,
        metodo: peticion.metodo,
        encabezados: peticion.encabezados,
        parametros: request.parametros,
        parametrosRuta: request.parametrosRuta,
        body: request.body,
      },
      transaccion
    )

    const respuestaEsArray = Array.isArray(respuesta)

    if (
      !esServicioInterno &&
      peticion.categoria === CategoriaPeticion.RECUPERACION &&
      peticion.configuracion?.evaluarRespuesta
    ) {
      this.peticionService.evaluarRespuesta(respuesta, peticion)
    }

    const hash = DataIntegrity.createHash({
      body: request.body,
      parametros: request.parametros,
      parametrosRuta: request.parametrosRuta,
    })

    const iopDto: IOPDto = {
      servicio: peticion.titulo ?? 'Servicio generico',
      endpoint: generarRutaDinamica(request.parametrosRuta, url),
      entrada: { ...request, hash },
      respuesta,
    }

    const iopCreado = await this.iopService.crear(
      iopDto,
      usuarioAuditoria,
      transaccion
    )

    return {
      mensaje: mensajes?.exito,
      iop: iopCreado.id,
      resultado: respuestaEsArray ? { respuesta } : respuesta,
    }
  }

  async ejecutarAccionCifrado(
    peticion: Peticion,
    request: PeticionAccionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const mensajes = peticion.configuracion.mensajes

    const iop = peticion.configuracion.iop as IopConfig

    const url = `${peticion.urlBase}${peticion.urlRecurso ?? ''}`

    const respuesta = await this.peticionService.ejecutarServicioCifrado(
      peticion.idEntidad,
      {
        codigo: peticion.codigo,
        url,
        metodo: peticion.metodo,
        encabezados: peticion.encabezados,
        parametros: request.parametros,
        parametrosRuta: request.parametrosRuta,
        body: request.body,
        ref: request.ref ? request.ref : iop.ref,
        llaves: {
          llavePublicaPublicador: iop.llavePublicaPublicador.value,
          llavePrivadaConsumidor: iop.llavePrivadaConsumidor.value,
        },
      },
      transaccion
    )

    const respuestaEsArray = Array.isArray(respuesta)

    if (
      peticion.categoria === CategoriaPeticion.RECUPERACION &&
      peticion.configuracion?.evaluarRespuesta
    ) {
      this.peticionService.evaluarRespuesta(respuesta, peticion)
    }

    const hash = DataIntegrity.createHash({
      body: request.body,
      parametros: request.parametros,
      parametrosRuta: request.parametrosRuta,
    })

    const iopDto: IOPDto = {
      servicio: peticion.titulo ?? 'Servicio generico',
      endpoint: generarRutaDinamica(request.parametrosRuta, url),
      entrada: { ...request, hash },
      respuesta,
    }

    const iopCreado = await this.iopService.crear(
      iopDto,
      usuarioAuditoria,
      transaccion
    )

    return {
      mensaje: mensajes?.exito,
      iop: iopCreado.id,
      resultado: respuestaEsArray ? { respuesta } : respuesta,
    }
  }
}
