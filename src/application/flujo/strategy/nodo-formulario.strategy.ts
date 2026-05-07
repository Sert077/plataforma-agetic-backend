import { FormularioService } from '@/application/entidad/service/formulario.service'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'
import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { ActualizarNodoFormularioDto } from '../dto/nodo-formulario.dto'
import { NodoDto } from '../dto/nodo.dto'
import { Nodo } from '../entity/nodo.entity'
import { NodoStrategy } from '../interface/nodo.interface'
import { NodoRepository } from '../repository'
import { AsignacionPermisoService } from '../service/asignacion-permiso.service'
import { GrupoEstado, TipoAsignacionPermisoEnum } from '../constant'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { GrupoService } from '@/core/usuario/service/grupo.service'

@Injectable()
export class NodoFormularioStrategy implements NodoStrategy {
  constructor(
    private readonly nodoRepository: NodoRepository,
    private readonly asignacionPermisoService: AsignacionPermisoService,
    private readonly formularioService: FormularioService,
    private readonly grupoService: GrupoService
  ) {}

  @TransaccionOpcional(NodoRepository)
  async crear(
    idFlujo: string,
    nodoDto: NodoDto,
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

  @TransaccionOpcional(NodoRepository)
  async actualizar(
    idNodo: string,
    actualizarNodoDto: ActualizarNodoFormularioDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria } = sesion
    if (actualizarNodoDto.asignacionPermisos) {
      await this.asignacionPermisoService.crear(
        {
          ...actualizarNodoDto.asignacionPermisos,
          idNodo,
          tipo: TipoAsignacionPermisoEnum.TODOS,
        },
        usuarioAuditoria,
        transaccion
      )
    } else {
      await this.asignacionPermisoService.inactivarPorIdNodo(
        idNodo,
        usuarioAuditoria,
        transaccion
      )
    }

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
    const asignacionPermiso =
      await this.asignacionPermisoService.obtenerPorIdNodo(nodo.id, transaccion)

    const formulario = nodo.idRecurso
      ? await this.formularioService.obtenerAtributosPorId(
          nodo.idRecurso,
          transaccion
        )
      : null

    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
      asignacionPermisos: asignacionPermiso,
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
    const asignacionPermiso =
      await this.asignacionPermisoService.obtenerPorIdNodo(nodo.id, transaccion)

    const formulario = nodo.idRecurso
      ? await this.formularioService.obtenerAtributosPorId(
          nodo.idRecurso,
          transaccion
        )
      : null

    return {
      id: nodo.id,
      nombre: nodo.nombre,
      descripcion: nodo.descripcion,
      tipo: nodo.tipo,
      configuracion: nodo.configuracion,
      asignacionPermisos: asignacionPermiso,
      recurso: formulario
        ? { id: formulario.id, nombre: formulario.nombre }
        : null,
    }
  }

  async validar(
    actualizarNodoDto: ActualizarNodoFormularioDto,
    session: SesionEntidadDto
  ) {
    // Validamos que el identificador del grupo sea correcto
    if (actualizarNodoDto.asignacionPermisos?.idGrupo) {
      const grupo = await this.grupoService.buscarPorId(
        actualizarNodoDto.asignacionPermisos.idGrupo
      )
      if (
        grupo.estado !== GrupoEstado.PUBLICADO ||
        grupo.idEntidad !== session.idEntidad
      ) {
        throw new PreconditionFailedException(
          'El grupo al que esta intentando asignar el nodo no es valido, verifique e intente nuevamente'
        )
      }
    }

    // Validamos que el identificador de recurso(formulario) sea correcto
    if (actualizarNodoDto.idRecurso) {
      const recurso = await this.formularioService.buscarPorID(
        actualizarNodoDto.idRecurso
      )
      if (recurso.idEntidad !== session.idEntidad) {
        throw new PreconditionFailedException(
          'El formulario seleccionado no es valido, verifique e intente nuevamente'
        )
      }
    }
  }
}
