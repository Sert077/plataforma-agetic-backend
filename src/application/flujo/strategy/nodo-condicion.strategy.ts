import { EntityManager } from 'typeorm'
import { NodoDto } from '../dto/nodo.dto'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoRepository } from '../repository'
import { Injectable } from '@nestjs/common'
import { ActualizarNodoCondicionDto } from '../dto/nodo-condicion.dto'
import { Nodo } from '../entity/nodo.entity'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'

@Injectable()
export class NodoCondicionStrategy implements NodoStrategy {
  constructor(
    private readonly nodoRepository: NodoRepository,
    private readonly evaluadorExpresionService: EvaluadorExpresionService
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

  async actualizar(
    idNodo: string,
    actualizarNodoDto: ActualizarNodoCondicionDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria } = sesion
    const configuracionSanitizada = SanitizacionJsonService.sanitizarJsonObject(
      actualizarNodoDto.configuracion
    )

    const nuevoNodo = new NodoDto()
    nuevoNodo.nombre = actualizarNodoDto.nombre
    nuevoNodo.descripcion = actualizarNodoDto.descripcion
    nuevoNodo.posicion = actualizarNodoDto.posicion
    nuevoNodo.configuracion = configuracionSanitizada

    return await this.nodoRepository.actualizar(
      idNodo,
      nuevoNodo,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerNodo(nodo: Nodo) {
    return await {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
    }
  }
  async obtenerNodoSinRecurso(nodo: Nodo) {
    return await {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
    }
  }

  validar(actualizarNodoDto: ActualizarNodoCondicionDto) {
    // Validamos las expresiones
    this.evaluadorExpresionService.validarExpresionesJson(actualizarNodoDto)
  }
}
