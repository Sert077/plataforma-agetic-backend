import { Messages } from '@/common/constants/response-messages'
import { NodoTipo } from '../constant'
import { NodoDto } from '../dto/nodo.dto'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoRepository } from '../repository'
import { Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'

@Injectable()
export class NodoInicioStrategy implements NodoStrategy {
  constructor(private readonly nodoRepository: NodoRepository) {}
  async crear(
    idFlujo: string,
    nodoDto: NodoDto,
    usuarioAuditoria: string,
    transaccion: EntityManager
  ) {
    const nodoInicio = await this.nodoRepository.existeNodoTipo(
      idFlujo,
      NodoTipo.INICIO,
      transaccion
    )
    if (nodoInicio) throw new NotFoundException(Messages.EXCEPTION_NODO_INICIO)
    const nodo = await this.nodoRepository.crear(
      { ...nodoDto, idFlujo, camino: 'CONTINUAR' },
      usuarioAuditoria,
      transaccion
    )
    return { id: nodo.id }
  }

  async actualizar(
    idNodo: string,
    actualizarNodoDto: any,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria } = sesion
    const nodo = await this.nodoRepository.buscarPorId(idNodo, transaccion)
    if (!nodo) {
      throw new NotFoundException(Messages.NOT_FOUND_NODE)
    }
    const nuevoNodo = new NodoDto()
    nuevoNodo.nombre = actualizarNodoDto.nombre
    nuevoNodo.descripcion = actualizarNodoDto.descripcion
    nuevoNodo.tipo = actualizarNodoDto.tipo
    nuevoNodo.posicion = actualizarNodoDto.posicion
    return await this.nodoRepository.actualizar(
      idNodo,
      nuevoNodo,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerNodo() {}
  async obtenerNodoSinRecurso() {}
  async validar() {}
}
