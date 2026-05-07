import { FormularioService } from '@/application/entidad/service/formulario.service'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { ActualizarNodoCertificadoDto } from '../dto/nodo-certificado.dto'
import { NodoDto } from '../dto/nodo.dto'
import { Nodo } from '../entity/nodo.entity'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoRepository } from '../repository'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'

@Injectable()
export class NodoCertificadoStrategy implements NodoStrategy {
  constructor(
    private readonly nodoRepository: NodoRepository,
    private readonly formularioService: FormularioService,
    private readonly credencialService: CredencialService,
    private readonly grupoService: GrupoService
  ) {}
  async crear(
    idFlujo: string,
    nodoDto: NodoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.nodoRepository.crear(
      { ...nodoDto, idFlujo },
      usuarioAuditoria,
      transaccion
    )
    return { id: nodo.id }
  }

  @TransaccionOpcional(NodoRepository)
  async actualizar(
    idNodo: string,
    actualizarNodoDto: ActualizarNodoCertificadoDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria } = sesion
    const nuevoNodo = new NodoDto()
    nuevoNodo.nombre = actualizarNodoDto.nombre
    nuevoNodo.descripcion = actualizarNodoDto.descripcion
    nuevoNodo.posicion = actualizarNodoDto.posicion
    nuevoNodo.configuracion = actualizarNodoDto.configuracion
    nuevoNodo.idRecurso = actualizarNodoDto.idRecurso
      ? actualizarNodoDto.idRecurso
      : null

    await this.nodoRepository.actualizar(
      idNodo,
      nuevoNodo,
      usuarioAuditoria,
      transaccion
    )
    return { id: idNodo }
  }

  async obtenerNodo(
    nodo: Nodo,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const formulario = nodo.idRecurso
      ? await this.formularioService.obtenerAtributosPorId(
          nodo.idRecurso,
          transaccion
        )
      : null

    const certificadoFirma = nodo.configuracion?.firma?.certificado
      ? await this.credencialService.obtenerCredencialPorIdYEntidad(
          nodo.configuracion?.firma?.certificado,
          idEntidad,
          transaccion
        )
      : null

    const grupoFirma = nodo.configuracion?.firma?.grupo
      ? await this.grupoService.buscarPorId(
          nodo.configuracion?.firma?.grupo,
          transaccion
        )
      : null

    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: {
        ...nodo.configuracion,
        firma: {
          ...nodo.configuracion?.firma,
          certificado: certificadoFirma
            ? {
                key: certificadoFirma.id,
                value: certificadoFirma.id,
                label: certificadoFirma.nombre,
              }
            : null,
          grupo: grupoFirma
            ? {
                key: grupoFirma.id,
                value: grupoFirma.id,
                label: grupoFirma.nombre,
              }
            : null,
        },
      },
      recurso: formulario
        ? { id: formulario.id, nombre: formulario.nombre }
        : null,
    }
  }

  async obtenerNodoSinRecurso(
    nodo: Nodo,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const formulario = nodo.idRecurso
      ? await this.formularioService.obtenerAtributosPorId(
          nodo.idRecurso,
          transaccion
        )
      : null

    const certificadoFirma = nodo.configuracion?.firma?.certificado
      ? await this.credencialService.obtenerCredencialPorIdYEntidad(
          nodo.configuracion?.firma?.certificado,
          idEntidad,
          transaccion
        )
      : null

    const grupoFirma = nodo.configuracion?.firma?.grupo
      ? await this.grupoService.buscarPorId(
          nodo.configuracion?.firma?.grupo,
          transaccion
        )
      : null

    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: {
        ...nodo.configuracion,
        firma: {
          ...nodo.configuracion?.firma,
          certificado: certificadoFirma
            ? {
                key: certificadoFirma.id,
                value: certificadoFirma.id,
                label: certificadoFirma.nombre,
              }
            : null,
          grupo: grupoFirma
            ? {
                key: grupoFirma.id,
                value: grupoFirma.id,
                label: grupoFirma.nombre,
              }
            : null,
        },
      },
      recurso: formulario
        ? { id: formulario.id, nombre: formulario.nombre }
        : null,
    }
  }

  async validar() {}
}
