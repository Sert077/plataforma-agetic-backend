import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { ActualizarNodoPpeDto } from '../dto/nodo-ppe.dto'
import { NodoDto } from '../dto/nodo.dto'
import { Nodo } from '../entity/nodo.entity'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoRepository } from '../repository'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'

@Injectable()
export class NodoPpeStrategy implements NodoStrategy {
  constructor(
    private readonly nodoRepository: NodoRepository,
    private readonly credencialService: CredencialService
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
    actualizarNodoDto: ActualizarNodoPpeDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria } = sesion
    const nuevoNodo = new NodoDto()
    nuevoNodo.nombre = actualizarNodoDto.nombre
    nuevoNodo.descripcion = actualizarNodoDto.descripcion
    nuevoNodo.posicion = actualizarNodoDto.posicion
    nuevoNodo.configuracion = actualizarNodoDto.configuracion

    return await this.nodoRepository.actualizar(
      idNodo,
      nuevoNodo,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerNodo(
    nodo: Nodo,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const idCredencialPpe = nodo.configuracion?.credencialPpe
    const idCredencialPpte = nodo.configuracion?.credencialPpte

    const credencialPpe = idCredencialPpe
      ? await this.credencialService.obtenerPorId(
          idEntidad,
          idCredencialPpe,
          transaccion
        )
      : null

    const credencialPpte = idCredencialPpte
      ? await this.credencialService.obtenerPorId(
          idEntidad,
          idCredencialPpte,
          transaccion
        )
      : null

    return await {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: {
        ...nodo.configuracion,
        credencialPpe: credencialPpe
          ? {
              id: credencialPpe.id,
              nombre: credencialPpe.nombre,
            }
          : null,
        credencialPpte: credencialPpte
          ? {
              id: credencialPpte.id,
              nombre: credencialPpte.nombre,
            }
          : null,
      },
    }
  }

  async obtenerNodoSinRecurso(
    nodo: Nodo,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const idCredencialPpe = nodo.configuracion?.credencialPpe
    const idCredencialPpte = nodo.configuracion?.credencialPpte

    const credencialPpe = idCredencialPpe
      ? await this.credencialService.obtenerCredencialPorIdYEntidad(
          idCredencialPpe,
          idEntidad,
          transaccion
        )
      : null

    const credencialPpte = idCredencialPpte
      ? await this.credencialService.obtenerCredencialPorIdYEntidad(
          idCredencialPpte,
          idEntidad,
          transaccion
        )
      : null

    return await {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: {
        ...nodo.configuracion,
        credencialPpe: credencialPpe
          ? {
              id: credencialPpe.id,
              nombre: credencialPpe.nombre,
            }
          : null,
        credencialPpte: credencialPpte
          ? {
              id: credencialPpte.id,
              nombre: credencialPpte.nombre,
            }
          : null,
      },
    }
  }

  async validar() {}
}
