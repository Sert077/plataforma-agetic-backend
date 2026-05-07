import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { NodoDto } from '../dto/nodo.dto'
import { Nodo } from '../entity/nodo.entity'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoRepository } from '../repository'
import { ActualizarNodoMensajeriaDto } from '../dto/nodo-mensajeria.dto'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'

@Injectable()
export class NodoMensajeriaStrategy implements NodoStrategy {
  constructor(private readonly nodoRepository: NodoRepository) {}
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
    actualizarNodoDto: ActualizarNodoMensajeriaDto,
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

  obtenerNodo(nodo: Nodo) {
    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descipcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
    }
  }

  obtenerNodoSinRecurso(nodo: Nodo) {
    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descipcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
    }
  }

  async validar() {}
}
