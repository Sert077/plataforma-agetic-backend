import { Injectable } from '@nestjs/common'
import dayjs from 'dayjs'

import { UsuarioRolEstado } from '@/core/authorization/constant'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { ActualizarUsuarioDto } from '../dto/actualizar-usuario.dto'
import { FiltrosUsuarioDto } from '../dto/filtros-usuario.dto'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { UsuarioEstado } from '@/core/usuario/constant'
import { TextService } from '@/common/lib/text.service'
import { RolEnum } from '@/core/authorization/rol.enum'
import { Persona } from '../entity/persona.entity'
import { Usuario } from '../entity/usuario.entity'
import { PersonaDto } from '../dto/persona.dto'
import { UsuarioDto } from '../dto/usuario.dto'
import { EntidadEstado } from '@/application/entidad/constants'
import { GrupoUsuarioEstado } from '@/application/flujo/constant'

@Injectable()
export class UsuarioRepository {
  constructor(private dataSource: DataSource) {}

  async listar(
    paginacionQueryDto: FiltrosUsuarioDto,
    usuarioRol: RolEnum,
    usuarioAuditoria: string,
    entidades?: string[],
    transaccion?: EntityManager
  ) {
    const { limite, saltar, filtro, orden, sentido, entidad, rolNombre, rol } =
      paginacionQueryDto

    const query = (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect(
        'usuario.usuarioRol',
        'usuarioRol',
        'usuarioRol.estado != :estadoA',
        { estadoA: UsuarioRolEstado.DELETE }
      )
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect(
        'usuarioRol.entidad',
        'entidad',
        'entidad.estado != :estadoB',
        { estadoB: EntidadEstado.BORRADO }
      )
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.grupoUsuario',
        'grupoUsuario',
        'grupoUsuario.estado = :estadoC',
        { estadoC: GrupoUsuarioEstado.ACTIVE }
      )
      .leftJoinAndSelect('grupoUsuario.grupo', 'grupo')

    switch (usuarioRol) {
      case RolEnum.ADMINISTRADOR:
        query.where('rol.rol = :rol', {
          rol: RolEnum.ADMINISTRADOR_PLATAFORMA,
        })
        break
      case RolEnum.ADMINISTRADOR_PLATAFORMA:
        query.where('rol.rol = :rol', {
          rol: RolEnum.ADMINISTRADOR_ENTIDAD,
        })
        break
      case RolEnum.ADMINISTRADOR_ENTIDAD:
        query
          .where('usuarioRol.idEntidad IN(:...entidades)', {
            entidades,
          })
          .andWhere('rol.rol = :rol', { rol: RolEnum.ADMINISTRADOR_UNIDAD })
        break
      case RolEnum.ADMINISTRADOR_UNIDAD:
        query
          .where(
            new Brackets((qb) => {
              qb.orWhere('usuarioRol.idEntidad IN(:...entidades)', {
                entidades,
              })
            })
          )
          .andWhere('rol.rol IN(:...roles)', {
            roles: [
              RolEnum.OPERADOR,
              RolEnum.SUPERVISOR,
              RolEnum.ADMINISTRADOR_UNIDAD,
            ],
          })
        break
      default:
        break
    }

    query
      .select([
        'usuario.id',
        'usuario.usuario',
        'usuario.estado',
        'usuario.fechaCreacion',
        'usuarioRol.idRol',
        'usuarioRol.idEntidad',
        'usuarioRol.idUsuario',
        'usuarioRol.estado',
        'usuarioRol.id',
        'rol.id',
        'rol.rol',
        'persona.nroDocumento',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.fechaNacimiento',
        'persona.tipoDocumento',
        'persona.genero',
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'persona.id',
        'grupoUsuario.id',
        'grupoUsuario.idGrupo',
        'grupo.id',
        'grupo.estado',
        'grupo.nombre',
      ])
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombres':
        query.addOrderBy('persona.nombres', sentido)
        break
      case 'entidad':
        query.addOrderBy('entidad.nombre', sentido)
        break
      case 'estado':
        query.addOrderBy('usuario.estado', sentido)
        break
      default:
        query.addOrderBy('usuario.fechaCreacion', 'DESC')
    }

    if (rol) {
      query.andWhere('rol.id IN(:...roles)', {
        roles: rol,
      })
    }

    if (rolNombre) {
      query.andWhere('rol.rol IN(:...roles)', {
        roles: rolNombre,
      })
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere(
            `CONCAT(persona.nombres, ' ', persona.primerApellido, ' ', persona.segundoApellido) ilike :filtro`,
            { filtro: `%${filtro}%` }
          )
        })
      )
    }

    if (entidad) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('entidad.nombre ilike :entidad', {
            entidad: `%${entidad}%`,
          })
          qb.orWhere('entidad.sigla ilike :entidad', {
            entidad: `%${entidad}%`,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async recuperar(transaction?: EntityManager) {
    return await (transaction ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .getMany()
  }

  async buscarUsuario(usuario: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where({ usuario: usuario })
      .getOne()
  }

  async buscarPorId(id: string, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Usuario) ??
      this.dataSource.getRepository(Usuario)
    )
      .createQueryBuilder('usuario')
      .select([
        'usuario.id',
        'usuario.usuario',
        'usuario.estado',
        'usuario.codigoTransaccion',
        'usuario.usuario',
        'usuario.correoElectronico',
      ])
      .where({ id: id })
      .getOne()
  }

  async buscarUsuarioRolPorId(id: string, transaccion?: EntityManager) {
    const usuario = await (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect(
        'usuario.usuarioRol',
        'usuarioRol',
        'usuarioRol.estado != :estado',
        { estado: UsuarioRolEstado.DELETE }
      )
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'usuario.id',
        'usuario.usuario',
        'usuario.contrasena',
        'usuario.estado',
        'usuario.correoElectronico',
        'usuario.ciudadaniaDigital',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.nroDocumento',
        'persona.fechaNacimiento',
        'persona.genero',
        'persona.telefono',
        'usuarioRol.idRol',
        'usuarioRol.idEntidad',
        'usuarioRol.idUsuario',
        'usuarioRol.estado',
        'usuarioRol.id',
        'rol',
      ])
      .where({ id })
      .getOne()

    if (usuario?.usuarioRol) {
      usuario.usuarioRol.sort((a, b) =>
        a.rol.rol === RolEnum.SOLICITANTE
          ? 1
          : b.rol.rol === RolEnum.SOLICITANTE
            ? -1
            : 0
      )
    }

    return usuario
  }

  async buscarUsuarioPorCI(ci: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuarioRol.entidad', 'entidad')
      .where('persona.nroDocumento = :ci and usuarioRol.estado = :estado', {
        ci: ci,
        estado: UsuarioRolEstado.ACTIVE,
      })
      .select([
        'usuario.id',
        'usuario.usuario',
        'usuario.contrasena',
        'usuario.estado',
        'usuario.correoElectronico',
        'usuario.ciudadaniaDigital',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.nroDocumento',
        'persona.fechaNacimiento',
        'usuarioRol.idRol',
        'usuarioRol.idEntidad',
        'usuarioRol.idUsuario',
        'usuarioRol.estado',
        'usuarioRol.id',
        'rol',
        'entidad',
      ])
      .getOne()
  }

  async buscarUsuarioPorCIEstado(ci: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuarioRol.entidad', 'entidad')
      .where(
        'persona.nroDocumento = :ci and usuarioRol.estado in (:...estado)',
        {
          ci: ci,
          estado: [UsuarioRolEstado.ACTIVE, UsuarioRolEstado.INACTIVE],
        }
      )
      .select([
        'usuario.id',
        'usuario.usuario',
        'usuario.contrasena',
        'usuario.estado',
        'usuario.correoElectronico',
        'usuario.ciudadaniaDigital',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.nroDocumento',
        'persona.fechaNacimiento',
        'usuarioRol.idRol',
        'usuarioRol.idEntidad',
        'usuarioRol.idUsuario',
        'usuarioRol.estado',
        'usuarioRol.id',
        'rol',
        'entidad',
      ])
      .getOne()
  }

  async verificarExisteUsuarioPorCI(ci: string, transaction: EntityManager) {
    const repo = transaction
      ? transaction.getRepository(Usuario)
      : this.dataSource.getRepository(Usuario)

    return await repo
      .createQueryBuilder('usuario')
      .leftJoin('usuario.persona', 'persona')
      .select('usuario.id')
      .where('persona.nroDocumento = :ci', { ci: ci })
      .getOne()
  }

  async buscarUsuarioPorCorreo(correo: string, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Usuario) ??
      this.dataSource.getRepository(Usuario)
    )
      .createQueryBuilder('usuario')
      .where('usuario.correoElectronico = :correo', { correo })
      .getOne()
  }

  async crear(
    idPersona: string,
    usuarioDto: UsuarioDto,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const usuario = await transaction.getRepository(Usuario).save(
      new Usuario({
        idPersona: idPersona,
        usuario: usuarioDto.usuario,
        estado: usuarioDto?.estado ?? UsuarioEstado.CREATE,
        correoElectronico: usuarioDto?.correoElectronico,
        contrasena:
          usuarioDto?.contrasena ??
          (await TextService.encrypt(TextService.generateUuid())),
        ciudadaniaDigital: usuarioDto?.ciudadaniaDigital ?? false,
        usuarioCreacion: usuarioAuditoria,
      })
    )
    return {
      id: usuario.id,
      estado: usuario.estado,
      correoElectronico: usuario.correoElectronico,
    }
  }

  async actualizar(
    idUsuario: string,
    usuarioDto: ActualizarUsuarioDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Usuario)
      : this.dataSource.getRepository(Usuario)

    const datosActualizar = new Usuario({
      estado: usuarioDto.estado || undefined,
      correoElectronico: usuarioDto.correoElectronico || undefined,
      contrasena: usuarioDto.contrasena || undefined,
      intentos: usuarioDto.intentos || undefined,
      fechaBloqueo: usuarioDto.fechaBloqueo
        ? dayjs(usuarioDto.fechaBloqueo).toDate()
        : undefined,
      codigoDesbloqueo: usuarioDto.codigoDesbloqueo,
      usuarioModificacion: usuarioAuditoria,
      ciudadaniaDigital: usuarioDto.ciudadaniaDigital || undefined,
    })
    await repo.update(idUsuario, datosActualizar)
    return
  }

  async actualizarUsuarioRolMultiple(
    idsUsuarioRol: Array<string>,
    usuarioRolDto: Partial<ActualizarUsuarioDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        ...usuarioRolDto,
        usuarioModificacion: usuarioAuditoria,
      })
      .whereInIds(idsUsuarioRol)
      .execute()
  }

  async actualizarContadorBloqueos(idUsuario: string, intento: number) {
    return await this.dataSource
      .createQueryBuilder()
      .update(Usuario)
      .set({
        intentos: intento,
      })
      .where({ id: idUsuario })
      .execute()
  }

  async actualizarDatosBloqueo(
    idUsuario: string,
    codigo: string | null,
    fechaBloqueo: Date | null
  ) {
    const datosActualizar = new Usuario({
      codigoDesbloqueo: codigo,
      fechaBloqueo: fechaBloqueo,
    })
    return await this.dataSource
      .createQueryBuilder()
      .update(Usuario)
      .set(datosActualizar)
      .where({ id: idUsuario })
      .execute()
  }

  async actualizarDatosActivacion(
    idUsuario: string,
    codigo: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const datosActualizar = new Usuario({
      codigoActivacion: codigo,
      usuarioModificacion: usuarioAuditoria,
    })
    return await transaction
      .createQueryBuilder()
      .update(Usuario)
      .set(datosActualizar)
      .where({ id: idUsuario })
      .execute()
  }

  async buscarPorCodigoRecuperacion(codigo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select(['usuario.id', 'usuario.estado', 'usuario.fechaBloqueo'])
      .where('usuario.codigoRecuperacion = :codigo', { codigo })
      .getOne()
  }

  async buscarPorCodigoTransaccion(codigo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select(['usuario.id', 'usuario.estado', 'usuario.fechaBloqueo'])
      .where('usuario.codigoTransaccion = :codigo', { codigo })
      .getOne()
  }

  async actualizarDatosPersona(persona: PersonaDto) {
    const datosActualizar = new Persona({
      ...persona,
    })
    return await this.dataSource
      .createQueryBuilder()
      .update(Persona)
      .set(datosActualizar)
      .where('nroDocumento = :nroDocumento', {
        nroDocumento: persona.nroDocumento,
      })
      .execute()
  }

  runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async ActualizarDatosPersonaId(
    idPersona: string,
    persona: Partial<PersonaDto>,
    transaction?: EntityManager
  ) {
    const datosActualizar = new Persona({
      ...persona,
    })
    await (transaction ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder()
      .update(Persona)
      .set(datosActualizar)
      .where('id = :id', {
        id: idPersona,
      })
      .execute()
    return
  }

  async obtenerUsuariosPorEntidad(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .where(
        'usuarioRol.idUsuario = usuario.id AND usuarioRol.idEntidad = :idEntidad',
        { idEntidad }
      )
      .andWhere('usuarioRol.estado = :estado', {
        estado: UsuarioRolEstado.ACTIVE,
      })
      .getMany()
  }

  async obtenerUsuariosPorEntidades(
    idsEntidad: Array<string>,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .where(
        'usuarioRol.idUsuario = usuario.id AND usuarioRol.idEntidad in (:...idsEntidad)',
        { idsEntidad }
      )
      .andWhere('usuarioRol.estado = :estado', {
        estado: UsuarioRolEstado.ACTIVE,
      })
      .getMany()
  }

  async obtenerPorId(idUsuario: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .where('usuario.id = :idUsuario', {
        idUsuario,
      })
      .select([
        'usuario.id',
        'usuario.correoElectronico',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.nroDocumento',
        'persona.fechaNacimiento',
        'persona.genero',
        'persona.telefono',
      ])
      .getOne()
  }

  async obtenerUsuarioEntidadRolesPorId(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('usuario.id = :idUsuario', {
        idUsuario,
      })
      .select([
        'usuario.id',
        'usuarioRol.id',
        'usuarioRol.idEntidad',
        'rol.id',
        'rol.rol',
      ])
      .getOne()
  }

  async obtenerUsuariosOperadoresPorEntidades(
    idsEntidades: Array<string>,
    transaccion?: EntityManager
  ) {
    if (idsEntidades.length === 0) {
      return []
    }
    return await (transaccion ?? this.dataSource)
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.usuarioRol',
        'usuarioRol',
        'usuarioRol.estado = :estado',
        { estado: UsuarioRolEstado.ACTIVE }
      )
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.nroDocumento',
      ])
      .where('usuarioRol.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('rol.rol = :rol', { rol: RolEnum.OPERADOR })
      .getMany()
  }
}
