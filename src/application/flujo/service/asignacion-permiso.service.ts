import { BaseService } from '@/common/base'
import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'

import {
  ActualizarAsignacionPermisoDto,
  CrearAsignacionPermisoDto,
} from '../dto/asignacion-permiso.dto'
import { UsuarioAsignadoService } from './usuario-asignado.service'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { AsignacionPermisoEstado, TipoAsignacionPermisoEnum } from '../constant'
import { AsignacionPermisoRepository, NodoRepository } from '../repository'
import { Messages } from '@/common/constants/response-messages'

@Injectable()
export class AsignacionPermisoService extends BaseService {
  constructor(
    @Inject(AsignacionPermisoRepository)
    private asignacionPermisoRepository: AsignacionPermisoRepository,
    private readonly usuarioAsignadoService: UsuarioAsignadoService
  ) {
    super()
  }

  @TransaccionOpcional(AsignacionPermisoRepository)
  async obtenerPorIdNodo(idNodo: string, transaccion?: EntityManager) {
    const asignaciones =
      await this.asignacionPermisoRepository.buscarConfiguracionPorIdNodo(
        idNodo,
        transaccion
      )

    const asignacionesMapeadas = asignaciones.map((asignacion) => ({
      ...asignacion,
      usuariosAsignados:
        asignacion?.usuariosAsignados?.map((usuarioAsignado) => ({
          idUsuario: usuarioAsignado.usuario?.id,
          nombres: usuarioAsignado.usuario?.persona?.nombres,
          apellidos: `${usuarioAsignado.usuario?.persona?.primerApellido} ${usuarioAsignado.usuario?.persona?.segundoApellido}`,
        })) ?? [],
    }))

    return asignacionesMapeadas
  }

  async obtenerPermisosGruposPorIdNodo(
    idNodo: string,
    transaccion?: EntityManager
  ) {
    const asignacionPermiso =
      await this.asignacionPermisoRepository.obtenerPermisosGrupoPorIdNodo(
        idNodo,
        transaccion
      )

    if (!asignacionPermiso) {
      throw new NotFoundException(Messages.EXCEPTION_NODO_PERMISOS)
    }

    return asignacionPermiso
  }

  async obtenerUnoPorIdNodo(idNodo: string, transaccion?: EntityManager) {
    const asignacion =
      await this.asignacionPermisoRepository.obtenerUnoPorIdNodo(
        idNodo,
        transaccion
      )

    return asignacion
  }

  @TransaccionOpcional(NodoRepository)
  async crear(
    crearAsignacionPermisoDto: CrearAsignacionPermisoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const asignacionesPermisos =
      await this.asignacionPermisoRepository.obtenerAsignacionesPorIdNodo(
        crearAsignacionPermisoDto.idNodo,
        transaccion
      )

    //Verificar si ya existe una asignación del tipo que estamos tratando
    const asignacionDelMismoTipo = asignacionesPermisos.find(
      (asignacion) => asignacion.tipo === crearAsignacionPermisoDto.tipo
    )
    //Inactivar todas las asignaciones activas de tipos diferentes
    const asignacionesActivas = asignacionesPermisos.filter(
      (asignacion) =>
        asignacion.estado === AsignacionPermisoEstado.ACTIV0 &&
        asignacion.tipo !== crearAsignacionPermisoDto.tipo
    )
    await Promise.all(
      asignacionesActivas.map(async (asignacion) => {
        await this.asignacionPermisoRepository.inactivar(
          asignacion.id,
          usuarioAuditoria,
          transaccion
        )
      })
    )

    const { idUsuarios, ...asignacionDtoSinUsuarios } =
      crearAsignacionPermisoDto

    let idAsignacion: string

    //Verificar si la asignación del mismo tipo está activa o inactiva
    if (asignacionDelMismoTipo) {
      if (asignacionDelMismoTipo.estado === AsignacionPermisoEstado.INACTIV0) {
        // Si está inactiva, la activamos y actualizamos los datos
        await this.asignacionPermisoRepository.actualizar(
          asignacionDelMismoTipo.id,
          {
            ...asignacionDtoSinUsuarios,
            estado: AsignacionPermisoEstado.ACTIV0,
          },
          usuarioAuditoria,
          transaccion
        )
        idAsignacion = asignacionDelMismoTipo.id
      } else {
        // Si ya está activa, simplemente actualizamos los datos
        await this.asignacionPermisoRepository.actualizar(
          asignacionDelMismoTipo.id,
          asignacionDtoSinUsuarios,
          usuarioAuditoria,
          transaccion
        )
        idAsignacion = asignacionDelMismoTipo.id
      }
    } else {
      //Si no existe asignación del mismo tipo, creamos una nueva
      const nuevaAsignacion = await this.asignacionPermisoRepository.crear(
        asignacionDtoSinUsuarios,
        usuarioAuditoria,
        transaccion
      )
      idAsignacion = nuevaAsignacion.id
    }

    //Si el tipo es `USUARIO`, asociar los usuarios a la asignación
    if (crearAsignacionPermisoDto.tipo === TipoAsignacionPermisoEnum.USUARIO) {
      if (idUsuarios && idUsuarios.length > 0) {
        return await this.usuarioAsignadoService.crear(
          idAsignacion,
          idUsuarios,
          usuarioAuditoria,
          transaccion
        )
      }
    }

    return {
      idAsignacion,
    }
  }

  async obtenerAsignacionPorIdNodo(
    idNodo: string,
    transaccion?: EntityManager
  ) {
    return await this.asignacionPermisoRepository.obtenerAsignacionesAcitvosPorIdNodo(
      idNodo,
      transaccion
    )
  }

  async inactivarPorIdNodo(
    idNodo: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.asignacionPermisoRepository.inactivarPorIdNodo(
      idNodo,
      usuarioAuditoria,
      transaccion
    )
  }

  async actualizar(
    id: string,
    permisoDto: ActualizarAsignacionPermisoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.asignacionPermisoRepository.actualizar(
      id,
      permisoDto,
      usuarioAuditoria,
      transaccion
    )
  }
}
