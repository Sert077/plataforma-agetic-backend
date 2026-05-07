import { BaseService } from '@/common/base'
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { GrupoUsuarioRepository } from '../repository/grupo-usuario.repository'
import { Messages } from '@/common/constants/response-messages'
import { UsuarioRepository } from '@/core/usuario/repository/usuario.repository'
import { RolRepository } from '@/core/authorization/repository/rol.repository'
import { RolEnum } from '@/core/authorization/rol.enum'
import { GrupoUsuario } from '../entity/grupo-usuario.entity'
import { EntityManager } from 'typeorm'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { idUsuariosDto } from '@/core/usuario/dto/usuario.dto'
import {
  GrupoEstado,
  GrupoUsuarioEstado,
} from '../../../application/flujo/constant'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { GrupoRepository } from '../repository/grupo.repository'

@Injectable()
export class GrupoUsuarioService extends BaseService {
  constructor(
    @Inject(GrupoUsuarioRepository)
    private grupoUsuarioRepository: GrupoUsuarioRepository,
    @Inject(UsuarioRepository) private usuarioRepository: UsuarioRepository,
    @Inject(RolRepository) private rolRepository: RolRepository,
    @Inject(GrupoRepository) private grupoRepository: GrupoRepository
  ) {
    super()
  }

  @TransaccionOpcional(GrupoUsuarioRepository)
  async crearMultiples(
    idGrupo: string,
    idsUsuariosDto: idUsuariosDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    // Filtra ids de usuario duplicados
    const idsUnicos = [...new Set(idsUsuariosDto.idUsuarios)]

    // Validar la existencia de usuarios
    await Promise.all(
      idsUnicos.map(async (idUsuario) => {
        const usuario = await this.usuarioRepository.buscarPorId(
          idUsuario,
          transaccion
        )
        if (!usuario) throw new NotFoundException(Messages.NOT_FOUND_USER)
      })
    )

    // Validar que el rol de los usuarios sea operador
    await Promise.all(
      idsUnicos.map(async (idUsuario) => {
        const roles = await this.rolRepository.obtenerRolesPorUsuario(
          idUsuario,
          transaccion
        )
        const rol = roles.find((rol) => rol.rol === RolEnum.OPERADOR)
        if (!rol) throw new ForbiddenException(Messages.NOT_IS_OPERATOR)
      })
    )

    // Obtener grupos ya asociados al usuario
    const gruposUsuarios = await this.grupoUsuarioRepository.listarPorIdGrupo(
      idGrupo,
      transaccion
    )

    // Filtrar usuarios en función de si están activos, inactivos o si son nuevos
    const { activos, inactivos, nuevos } = this.verificarGrupoUsuarios(
      gruposUsuarios,
      idsUnicos
    )

    // 1. Activar los usuarios inactivos
    if (inactivos.length > 0) {
      await this.grupoUsuarioRepository.activar(
        idGrupo,
        inactivos,
        usuarioAuditoria,
        transaccion
      )
    }

    if (activos.length > 0) {
      await this.grupoUsuarioRepository.activar(
        idGrupo,
        activos,
        usuarioAuditoria,
        transaccion
      )
    }

    // 2. Crear nuevos registros para los usuarios que no están en el grupo
    if (nuevos.length > 0) {
      await Promise.all(
        nuevos.map(async (nuevo) => {
          await this.grupoUsuarioRepository.crear(
            { idGrupo: idGrupo, idUsuario: nuevo },
            usuarioAuditoria,
            transaccion
          )
        })
      )
    }

    return {
      activos,
      inactivos,
      nuevos,
    }
  }

  @TransaccionOpcional(GrupoUsuarioRepository)
  async asignarMultiplesGrupos(
    idsGrupos: string[],
    idUsuario: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    // Filtra ids de usuario duplicados
    const idsUnicos = [...new Set(idsGrupos)]

    // Validar la existencia de los grupos y que este en estado publicado
    await Promise.all(
      idsUnicos.map(async (idGrupo) => {
        const grupo = await this.grupoRepository.buscarPorId(
          idGrupo,
          transaccion
        )
        if (!grupo) throw new NotFoundException(Messages.NOT_FOUND_GROUP)
        if (grupo.estado !== GrupoEstado.PUBLICADO)
          throw new NotFoundException(Messages.NOT_PUBLISHED_GROUP)
      })
    )

    // Obtener usuarios ya asociados al grupo
    const gruposUsuarios = await this.grupoUsuarioRepository.listarPorIdUsuario(
      idUsuario,
      transaccion
    )

    // Filtrar usuarios en función de si están activos, inactivos o si son nuevos
    const { activos, inactivos, nuevos, excluir } = this.verificarUsuarioGrupos(
      gruposUsuarios,
      idsUnicos
    )

    // 1. Activar los usuarios inactivos
    if (inactivos.length > 0) {
      await this.grupoUsuarioRepository.activarPorIdsGrupos(
        idUsuario,
        inactivos,
        usuarioAuditoria,
        transaccion
      )
    }

    if (activos.length > 0) {
      await this.grupoUsuarioRepository.inactivarPorIdsGrupos(
        idUsuario,
        activos,
        usuarioAuditoria,
        transaccion
      )
    }

    // 2. Crear nuevos registros para los usuarios que no están en el grupo
    if (nuevos.length > 0) {
      await Promise.all(
        nuevos.map(async (nuevo) => {
          await this.grupoUsuarioRepository.crear(
            { idGrupo: nuevo, idUsuario: idUsuario },
            usuarioAuditoria,
            transaccion
          )
        })
      )
    }

    if (excluir.length > 0) {
      await this.grupoUsuarioRepository.inactivarPorIdsGrupos(
        idUsuario,
        excluir,
        usuarioAuditoria,
        transaccion
      )
    }

    return {
      activos,
      inactivos,
      nuevos,
    }
  }

  async listarUsuariosPorGrupo(
    idGrupo: string,
    paginacion: PaginacionQueryDto
  ): Promise<[GrupoUsuario[], number]> {
    const resultado = await this.grupoUsuarioRepository.listarUsuariosPorGrupo(
      idGrupo,
      paginacion
    )
    const [gruposUsuarios, number] = resultado
    const mapeado: any = gruposUsuarios.map((grupoUsuario) => ({
      id: grupoUsuario.id,
      usuario: {
        id: grupoUsuario.usuario.id,
        nombres: grupoUsuario.usuario.persona.nombres,
        primerApellido: grupoUsuario.usuario.persona.primerApellido,
        segundoApellido: grupoUsuario.usuario.persona.segundoApellido,
        tipoDocumento: grupoUsuario.usuario.persona.tipoDocumento,
        nroDocumento: grupoUsuario.usuario.persona.nroDocumento,
      },
    }))
    return [mapeado, number]
  }

  async listarPorGrupo(idGrupo: string, transaccion?: EntityManager) {
    return await this.grupoUsuarioRepository.listarPorIdGrupo(
      idGrupo,
      transaccion
    )
  }

  async inactivar(
    idGrupoUsuario: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const grupoUsuario = await this.grupoUsuarioRepository.buscarPorId(
      idGrupoUsuario,
      transaccion
    )
    if (!grupoUsuario) {
      throw new NotFoundException(Messages.NOT_FOUND_ASSIGN)
    }
    return await this.grupoUsuarioRepository.inactivar(
      grupoUsuario.idGrupo,
      [grupoUsuario.idUsuario],
      usuarioAuditoria,
      transaccion
    )
  }

  async inactivarAsignaciones(
    idsAsignaciones: string[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.grupoUsuarioRepository.inactivarAsignaciones(
      idsAsignaciones,
      usuarioAuditoria,
      transaccion
    )
  }

  verificarGrupoUsuarios(
    gruposUsuarios: Array<{
      idUsuario: string
      estado: string
    }>,
    idsUsuarios: string[]
  ) {
    // Filtrar usuarios que están inactivos
    const inactivos = gruposUsuarios
      .filter(
        (grupoUsuario) =>
          idsUsuarios.includes(grupoUsuario.idUsuario) &&
          grupoUsuario.estado === GrupoUsuarioEstado.INACTIVE
      )
      .map((grupoUsuario) => grupoUsuario.idUsuario)

    // Filtrar usuarios que ya están activos
    const activos = gruposUsuarios
      .filter(
        (grupoUsuario) =>
          idsUsuarios.includes(grupoUsuario.idUsuario) &&
          grupoUsuario.estado === GrupoUsuarioEstado.ACTIVE
      )
      .map((grupoUsuario) => grupoUsuario.idUsuario)

    // Filtrar usuarios que son nuevos (no están en la lista de gruposUsuarios)
    const nuevos = idsUsuarios.filter((idUsuario) =>
      gruposUsuarios.every(
        (grupoUsuario) => grupoUsuario.idUsuario !== idUsuario
      )
    )

    const excluir = gruposUsuarios
      .filter(
        (grupoUsuario) =>
          !idsUsuarios.includes(grupoUsuario.idUsuario) &&
          grupoUsuario.estado === GrupoUsuarioEstado.ACTIVE
      )
      .map((grupoUsuario) => grupoUsuario.idUsuario)

    return {
      activos,
      inactivos,
      nuevos,
      excluir,
    }
  }

  verificarUsuarioGrupos(
    gruposUsuarios: Array<{
      idGrupo: string
      estado: string
    }>,
    idsGrupos: string[]
  ) {
    // Filtrar usuarios que están inactivos
    const inactivos = gruposUsuarios
      .filter(
        (grupoUsuario) =>
          idsGrupos.includes(grupoUsuario.idGrupo) &&
          grupoUsuario.estado === GrupoUsuarioEstado.INACTIVE
      )
      .map((grupoUsuario) => grupoUsuario.idGrupo)

    // Filtrar usuarios que ya están activos
    const activos = gruposUsuarios
      .filter(
        (grupoUsuario) =>
          idsGrupos.includes(grupoUsuario.idGrupo) &&
          grupoUsuario.estado === GrupoUsuarioEstado.ACTIVE
      )
      .map((grupoUsuario) => grupoUsuario.idGrupo)

    // Filtrar usuarios que son nuevos (no están en la lista de gruposUsuarios)
    const nuevos = idsGrupos.filter((idGrupo) =>
      gruposUsuarios.every((grupoUsuario) => grupoUsuario.idGrupo !== idGrupo)
    )

    const excluir = gruposUsuarios
      .filter(
        (grupoUsuario) =>
          !idsGrupos.includes(grupoUsuario.idGrupo) &&
          grupoUsuario.estado === GrupoUsuarioEstado.ACTIVE
      )
      .map((grupoUsuario) => grupoUsuario.idGrupo)

    return {
      activos,
      inactivos,
      nuevos,
      excluir,
    }
  }
}
