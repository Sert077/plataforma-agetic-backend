import { Injectable } from '@nestjs/common'
import { NodoStrategy } from '../interface/nodo.interface'
import { EntityManager } from 'typeorm'
import { Nodo } from '../entity/nodo.entity'
import { NodoRepository } from '../repository'
import { NodoDto } from '../dto/nodo.dto'
import { ActualizarNodoTareaDto } from '../dto/nodo-tarea.dto'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'

@Injectable()
export class NodoTareaStrategy implements NodoStrategy {
  constructor(
    private readonly nodoRepository: NodoRepository,
    private readonly evaluadorExpresionService: EvaluadorExpresionService
  ) {}
  async crear(
    idFlujo: string,
    nodoDto: any,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodo = await this.nodoRepository.crear(
      { ...nodoDto, idFlujo: idFlujo },
      usuarioAuditoria,
      transaccion
    )
    return { id: nodo.id }
  }

  async actualizar(
    idNodo: string,
    actualizarNodoDto: ActualizarNodoTareaDto,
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
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
    }
  }

  obtenerNodoSinRecurso(nodo: Nodo) {
    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
    }
  }

  validar(actualizarNodoDto: ActualizarNodoTareaDto) {
    // Validamos las expresiones
    this.evaluadorExpresionService.validarExpresionesJson(actualizarNodoDto)
  }
}
