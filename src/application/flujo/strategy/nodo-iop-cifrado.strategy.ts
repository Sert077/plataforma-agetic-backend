import { PeticionService } from '@/application/entidad/service/peticion.service'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'
import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { ActualizarNodoIopDto } from '../dto/nodo-iop.dto'
import { NodoDto } from '../dto/nodo.dto'
import { Nodo } from '../entity/nodo.entity'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoRepository } from '../repository'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'

@Injectable()
export class NodoIopCifradoStrategy implements NodoStrategy {
  constructor(
    private readonly nodoRepository: NodoRepository,
    private readonly peticionService: PeticionService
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
    actualizarNodoDto: ActualizarNodoIopDto,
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
    nuevoNodo.idRecurso = actualizarNodoDto.idRecurso
      ? actualizarNodoDto.idRecurso
      : null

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
    const peticion = nodo.idRecurso
      ? await this.peticionService.obtenerPorId(nodo.idRecurso, transaccion)
      : null

    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
      recurso: peticion
        ? {
            id: peticion?.id,
            titulo: peticion?.titulo,
            categoria: peticion?.categoria,
            configuracion: peticion?.configuracion,
          }
        : null,
    }
  }
  async obtenerNodoSinRecurso(
    nodo: Nodo,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const peticion = nodo.idRecurso
      ? await this.peticionService.obtenerPorId(nodo.idRecurso, transaccion)
      : null

    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
      recurso: peticion
        ? {
            id: peticion?.id,
            titulo: peticion?.titulo,
            categoria: peticion?.categoria,
          }
        : null,
    }
  }

  async validar() {}
}
