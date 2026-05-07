import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { AuthorizationService } from '@/core/authorization/controller/authorization.service'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { SegipService } from '@/core/external-services/iop/segip/segip.service'
import { RolRepository } from '@/core/authorization/repository/rol.repository'
import { RolEstado, UsuarioRolEstado } from '@/core/authorization/constant'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { PersonaRepository } from '../repository/persona.repository'
import { UsuarioRepository } from '../repository/usuario.repository'
import { Messages } from '@/common/constants/response-messages'
import { EntidadEstado } from '@/application/entidad/constants'
import { FiltrosUsuarioDto } from '../dto/filtros-usuario.dto'
import { GrupoUsuarioService } from './grupo-usuario.service'
import { GrupoEstado } from '@/application/flujo/constant'
import { PermisosCreacion, RolEnum } from '@/core/authorization/rol.enum'
import { TextService } from '@/common/lib/text.service'
import { UsuarioEstado } from '@/core/usuario/constant'
import { rolesAgencia } from '@/common/constants'
import { SesionDto } from '@/common/dto/sesion.dto'
import { PersonaService } from './persona.service'
import { Usuario } from '../entity/usuario.entity'
import { PersonaDto } from '../dto/persona.dto'
import { BaseService } from '@/common/base'
import { EntityManager } from 'typeorm'
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
  UnauthorizedException,
} from '@nestjs/common'
import {
  CierreRepository,
  EntidadRepository,
} from '@/application/entidad/repository'
import { ActualizarUsuarioRolDto } from '../dto/actualizar-usuario-rol.dto'

@Injectable()
export class UsuarioService extends BaseService {
  constructor(
    @Inject(UsuarioRolRepository)
    private usuarioRolRepositorio: UsuarioRolRepository,
    @Inject(UsuarioRepository)
    private usuarioRepositorio: UsuarioRepository,
    @Inject(PersonaRepository)
    private personaRepositorio: PersonaRepository,
    @Inject(EntidadRepository)
    private entidadRepositorio: EntidadRepository,
    @Inject(CierreRepository)
    private cierreRepository: CierreRepository,
    @Inject(RolRepository)
    private rolRepositorio: RolRepository,
    private readonly authorizationService: AuthorizationService,
    private readonly grupoUsuarioService: GrupoUsuarioService,
    private readonly entidadArbolService: EntidadArbolService,
    private readonly personaService: PersonaService,
    private readonly segipServices: SegipService,
    private readonly iopServices: IOPService
  ) {
    super()
  }

  async listar(
    idRol: string,
    paginacionQueryDto: FiltrosUsuarioDto,
    usuarioAuditoria: string,
    idEntidad?: string,
    transaccion?: EntityManager
  ): Promise<[Array<Usuario>, number]> {
    let entidades: string[] | undefined = undefined

    if (idEntidad) {
      const cierres = await this.cierreRepository.obtenerHijos(
        idEntidad,
        transaccion
      )
      entidades = cierres.map((entidad) => {
        return entidad.idDescendiente ?? entidad.id
      })
    }

    const rol = await this.rolRepositorio.buscarPorId(idRol, transaccion)
    if (!rol) {
      throw new NotFoundException(Messages.NOT_FOUND_ROLE)
    }

    if (
      rol.rol === RolEnum.ADMINISTRADOR_UNIDAD ||
      rol.rol === RolEnum.ADMINISTRADOR_ENTIDAD
    ) {
      entidades?.push(idEntidad as string)
    }

    const usuarios = await this.usuarioRepositorio.listar(
      paginacionQueryDto,
      rol.rol as RolEnum,
      usuarioAuditoria,
      entidades,
      transaccion
    )

    const usuariosFiltro = usuarios[0].map((usuario) => {
      usuario.estado = usuario.usuarioRol.every(
        (rol) => rol.estado === UsuarioRolEstado.ACTIVE
      )
        ? UsuarioRolEstado.ACTIVE
        : UsuarioRolEstado.INACTIVE
      usuario.grupoUsuario = usuario.grupoUsuario.filter(
        (grupoUsuario) => grupoUsuario.grupo.estado === GrupoEstado.PUBLICADO
      )
      return usuario
    })
    return [usuariosFiltro, usuarios[1]]
  }

  async existeUsuario(transaction?: EntityManager): Promise<boolean> {
    try {
      const existe = await this.usuarioRepositorio.recuperar(transaction)
      if (existe.length > 0) {
        return true
      }
      return false
    } catch (error) {
      throw new PreconditionFailedException(Messages.EXCEPTION_DEFAULT)
    }
  }

  async buscarUsuario(usuario: string) {
    return await this.usuarioRepositorio.buscarUsuario(usuario)
  }

  async crearConPersonaExistente(
    idPersona: string,
    nroDocumento: string,
    otrosDatos: { correoElectronico: string },
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      // verificar si el usuario ya fue registrado
      const usuario = await this.usuarioRepositorio.verificarExisteUsuarioPorCI(
        nroDocumento,
        transaction
      )
      let idUsuario
      if (!usuario) {
        const usuarioResult = await this.usuarioRepositorio.crear(
          idPersona,
          {
            estado: UsuarioEstado.ACTIVE,
            correoElectronico: otrosDatos?.correoElectronico,
            ciudadaniaDigital: true,
          },
          usuarioAuditoria,
          transaction
        )
        idUsuario = usuarioResult.id
      } else idUsuario = usuario.id

      // Crear rol SOLICITANTE si no existe
      const rolSolicitante = await this.rolRepositorio.buscarPorNombreRol(
        RolEnum.SOLICITANTE,
        transaction
      )

      if (!rolSolicitante) {
        throw new NotFoundException(Messages.NO_PERMISSION_FOUND)
      }

      const usuarioRoles = await this.usuarioRepositorio.buscarUsuarioRolPorId(
        idUsuario,
        transaction
      )

      const roles = usuarioRoles?.usuarioRol

      if (roles) {
        const existeSolicitante = roles.some(
          (registro) => registro.idRol === rolSolicitante!.id
        )

        if (!existeSolicitante)
          await this.usuarioRolRepositorio.crear(
            idUsuario,
            [rolSolicitante.id],
            usuarioAuditoria,
            undefined,
            transaction
          )

        if (existeSolicitante)
          await this.usuarioRolRepositorio.activar(
            idUsuario,
            [rolSolicitante.id],
            usuarioAuditoria,
            transaction
          )
      }
      return { id: idUsuario }
    }

    const result = await this.usuarioRepositorio.runTransaction(op)
    return result
  }

  async crearConCiudadaniaV2(
    personaCiudadania: PersonaDto,
    otrosDatos: { correoElectronico: string },
    usuarioAuditoria: string
  ) {
    const op = async (transaction: EntityManager) => {
      const persona = new PersonaDto()
      // completar campos de Ciudadanía
      persona.tipoDocumento = personaCiudadania.tipoDocumento
      persona.nroDocumento = personaCiudadania.nroDocumento
      persona.fechaNacimiento = personaCiudadania.fechaNacimiento
      persona.nombres = personaCiudadania.nombres
      persona.primerApellido = personaCiudadania.primerApellido
      persona.segundoApellido = personaCiudadania.segundoApellido
      persona.telefono = personaCiudadania.telefono
      persona.uuidCiudadano = personaCiudadania.uuidCiudadano

      const usuario = await this.usuarioRepositorio.verificarExisteUsuarioPorCI(
        persona.nroDocumento,
        transaction
      )
      const primerRegistro = await this.existeUsuario(transaction)
      if (usuario) throw new PreconditionFailedException(Messages.EXISTING_USER)

      const rol = await this.rolRepositorio.buscarPorNombreRol(
        RolEnum.SOLICITANTE,
        transaction
      )

      if (!rol) {
        throw new NotFoundException(Messages.NO_PERMISSION_FOUND)
      }

      const nuevaPersona = await this.personaRepositorio.crear(
        persona,
        usuarioAuditoria,
        transaction
      )

      const nuevoUsuario = await this.usuarioRepositorio.crear(
        nuevaPersona.id,
        {
          usuario: personaCiudadania.nroDocumento,
          estado: UsuarioEstado.ACTIVE,
          correoElectronico: otrosDatos?.correoElectronico,
          ciudadaniaDigital: true,
        },
        usuarioAuditoria,
        transaction
      )

      if (!primerRegistro) {
        const rolAdm = await this.rolRepositorio.buscarPorNombreRol(
          RolEnum.ADMINISTRADOR,
          transaction
        )
        if (!rolAdm) {
          throw new NotFoundException(Messages.NO_PERMISSION_FOUND)
        }
        await this.usuarioRolRepositorio.crear(
          nuevoUsuario.id,
          [rol.id, rolAdm.id],
          usuarioAuditoria,
          undefined,
          transaction
        )
      } else {
        await this.usuarioRolRepositorio.crear(
          nuevoUsuario.id,
          [rol.id],
          usuarioAuditoria,
          undefined,
          transaction
        )
      }

      return nuevoUsuario
    }

    const result = await this.usuarioRepositorio.runTransaction(op)

    return { id: result.id, estado: result.estado }
  }

  verificarPermisos(usuarioAuditoria: string, id: string) {
    if (usuarioAuditoria === id) {
      throw new ForbiddenException(Messages.EXCEPTION_OWN_ACCOUNT_ACTION)
    }
  }

  /**
   * Se usa cuando un usuario actualiza los datos de otro usuario
   * @param idUsuario Id del usuario
   * @param usuarioDto Datos del usuario
   * @param sesion Sesion del usuario que lo actualiza
   * @param transaccion Transaccion
   */
  @TransaccionOpcional(UsuarioRepository)
  async actualizarUsuario(
    idUsuario: string,
    usuarioDto: any,
    sesion: SesionDto,
    transaccion?: EntityManager
  ) {
    const { roles, idEntidad, idsGrupos } = usuarioDto
    const rolesUnicos = [...new Set(roles)] as string[]

    await this.validarJerarquiaRolCreacion(
      rolesUnicos,
      sesion.nombreRol,
      transaccion
    )
    await this.validarPorRolYEntidad(sesion, idUsuario, idEntidad, transaccion)

    const usuario = await this.usuarioRepositorio.buscarUsuarioRolPorId(
      idUsuario,
      transaccion
    )
    if (!usuario) throw new NotFoundException(Messages.INVALID_USER)

    await this.usuarioRepositorio.ActualizarDatosPersonaId(
      usuario.persona.id,
      {
        telefono: usuarioDto.persona.telefono,
        genero: usuarioDto.persona.genero,
      },
      transaccion
    )

    const esAdminUnidad = sesion.nombreRol === RolEnum.ADMINISTRADOR_UNIDAD

    // valida que usuario no trate de modificarse a si mismo excepto si es admin unidad
    !esAdminUnidad && this.verificarPermisos(idUsuario, sesion.usuarioAuditoria)

    if (roles && esAdminUnidad) {
      await this.actualizarRolesUsuarioEnAgencia(
        {
          idUsuario,
          idRoles: roles,
          idEntidad: idEntidad!,
        },
        sesion,
        transaccion
      )
    }

    if (roles && !esAdminUnidad) {
      const rolesExcluir = await this.rolRepositorio.buscarPorNombresRoles(
        [RolEnum.SOLICITANTE],
        transaccion
      )

      await this.actualizarRolesPorRolYEntidad(
        {
          id: idUsuario,
          roles: roles,
          idEntidad: idEntidad ?? null,
        },
        sesion,
        rolesExcluir.map((rol) => rol.id),
        transaccion
      )
    }

    if (sesion.nombreRol === RolEnum.ADMINISTRADOR_UNIDAD) {
      await this.grupoUsuarioService.asignarMultiplesGrupos(
        idsGrupos,
        usuario.id,
        sesion.usuarioAuditoria,
        transaccion
      )
    }

    return { id: usuario.id }
  }

  /**
   * Actualiza un usuario
   * @param idUsuario
   * @param usuarioDto
   * @param usuarioAuditoria
   * @param sesion
   * @note no realiza validaciones de roles ni entidades
   * @returns
   */
  async actualizarDatos(
    idUsuario: string,
    usuarioDto: ActualizarUsuarioRolDto,
    usuarioAuditoria: string
  ) {
    // 1. verificar que exista el usuario
    const op = async (transaction: EntityManager) => {
      const usuario = await this.usuarioRepositorio.buscarUsuarioRolPorId(
        idUsuario,
        transaction
      )
      if (!usuario) throw new NotFoundException(Messages.INVALID_USER)

      const persona = await this.personaRepositorio.buscarPersonaPorCI(
        usuarioDto.persona,
        transaction
      )
      if (!persona) {
        throw new PreconditionFailedException(Messages.INVALID_USER)
      }

      await this.usuarioRepositorio.ActualizarDatosPersonaId(
        persona.id,
        {
          telefono: usuarioDto.persona.telefono,
          genero: usuarioDto.persona.genero,
        },
        transaction
      )

      const { correoElectronico, ciudadaniaDigital } = usuarioDto

      // 2. verificar que el email no este registrado
      if (
        correoElectronico &&
        correoElectronico !== usuario.correoElectronico
      ) {
        const existe = await this.usuarioRepositorio.buscarUsuarioPorCorreo(
          correoElectronico,
          transaction
        )
        if (existe) {
          throw new PreconditionFailedException(Messages.EXISTING_EMAIL)
        }
        await this.usuarioRepositorio.actualizar(
          idUsuario,
          { correoElectronico: correoElectronico },
          usuarioAuditoria,
          transaction
        )
      }

      if (ciudadaniaDigital) {
        await this.usuarioRepositorio.actualizar(
          idUsuario,
          { ciudadaniaDigital },
          usuarioAuditoria,
          transaction
        )
      }

      return { id: usuario.id }
    }

    return await this.usuarioRepositorio.runTransaction(op)
  }

  async actualizarRolesPorRolYEntidad(
    usuarioActualizar: {
      id: string
      roles: Array<string>
      idEntidad: string
    },
    sesion: SesionDto,
    rolesExcluir: Array<string>,
    transaccion?: EntityManager
  ) {
    const usuarioRoles =
      await this.usuarioRolRepositorio.obtenerRolesPorUsuario(
        usuarioActualizar.id,
        transaccion
      )

    const aInactivar: any[] = []
    const aActivar: any[] = []
    const aCrear: string[] = []

    // Map de roles en la nueva entidad
    const rolesExistentesNuevaEntidad = usuarioRoles
      .filter((r: any) => r.idEntidad === usuarioActualizar.idEntidad)
      .reduce((map, r) => map.set(r.idRol, r), new Map<string, any>())

    // Procesar roles en la nueva entidad
    for (const idRol of usuarioActualizar.roles) {
      const existente = rolesExistentesNuevaEntidad.get(idRol)
      if (existente) {
        if (existente.estado === UsuarioRolEstado.DELETE)
          aActivar.push(existente)
      } else {
        aCrear.push(idRol)
      }
    }

    // En caso de que usuarioRol esta inactivo se considera para estado BORRADO
    // Inactivar roles activos en otras entidades
    usuarioRoles
      .filter(
        (r) =>
          (r.estado === UsuarioRolEstado.ACTIVE ||
            r.estado === UsuarioRolEstado.INACTIVE) &&
          r.idEntidad !== usuarioActualizar.idEntidad
      )
      .forEach((r) => aInactivar.push(r))

    const aActivarFiltro = aActivar.filter((rol) =>
      rolesExcluir.every((excluir) => {
        return excluir !== rol.rol.id
      })
    )
    const aInactivarFiltro = aInactivar.filter((rol) =>
      rolesExcluir.every((excluir) => {
        return excluir !== rol.rol.id
      })
    )
    const nuevosFiltro = aCrear.filter((rol) =>
      rolesExcluir.every((excluir) => {
        return excluir !== rol
      })
    )

    if (aInactivarFiltro.length) {
      await this.usuarioRolRepositorio.actualizar(
        aInactivarFiltro.map((uRol) => uRol.id),
        { estado: UsuarioRolEstado.DELETE },
        sesion.usuarioAuditoria,
        transaccion
      )
    }

    if (aActivarFiltro.length) {
      await this.usuarioRolRepositorio.actualizar(
        aActivarFiltro.map((uRol) => uRol.id),
        { estado: UsuarioRolEstado.ACTIVE },
        sesion.usuarioAuditoria,
        transaccion
      )
    }

    if (nuevosFiltro.length) {
      await this.usuarioRolRepositorio.crear(
        usuarioActualizar.id,
        nuevosFiltro,
        sesion.usuarioAuditoria,
        usuarioActualizar.idEntidad ?? undefined,
        transaccion
      )
    }
  }

  async actualizarRolesUsuarioEnAgencia(
    rolesUsuarioAgencia: {
      idEntidad: string
      idUsuario: string
      idRoles: string[]
    },
    sesion: SesionDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria } = sesion
    const { idEntidad, idUsuario, idRoles } = rolesUsuarioAgencia
    const rolesIds = [...new Set(idRoles)]

    //Inactivamos todos los roles de agencia que pueda tener el usuario
    const rolesDeAgencia = await this.rolRepositorio.buscarPorNombresRoles(
      rolesAgencia,
      transaccion
    )
    const idsRolesAgencia = rolesDeAgencia.map((rol) => rol.id)

    await this.usuarioRolRepositorio.inactivar(
      idUsuario,
      idsRolesAgencia,
      usuarioAuditoria,
      transaccion
    )

    //Activamos roles existentes y creamos nuevos
    const usuarioRoles =
      await this.usuarioRolRepositorio.listarPorIdUsuarioIdEntidad(
        idUsuario,
        idEntidad,
        transaccion
      )

    const promesas = rolesIds.map(async (idRol) => {
      const usuarioRolEncontrado = usuarioRoles.find(
        (usuarioRol) => usuarioRol.idRol === idRol
      )

      if (usuarioRolEncontrado) {
        return await this.usuarioRolRepositorio.actualizarUsuarioRol(
          usuarioRolEncontrado.id,
          UsuarioRolEstado.ACTIVE,
          usuarioAuditoria,
          transaccion
        )
      } else {
        return await this.usuarioRolRepositorio.crear(
          idUsuario,
          [idRol],
          usuarioAuditoria,
          idEntidad,
          transaccion
        )
      }
    })
    await Promise.all(promesas)
  }

  async buscarUsuarioPerfil(id: string, idRol: string) {
    const perfil = await this.buscarUsuarioId(id)
    // Retornamos la entidad para configuración de formularios
    const { entidad, rol, esUnidadCertificadora } =
      await this.obtenerEntidadPorUsuarioRol(id, idRol)

    return {
      ...perfil,
      idRol,
      rol: rol.rol,
      entidad: entidad ? { ...entidad, esUnidadCertificadora } : undefined,
    }
  }

  async buscarUsuarioId(id: string, transaccion?: EntityManager) {
    const usuario = await this.usuarioRepositorio.buscarUsuarioRolPorId(
      id,
      transaccion
    )

    if (!usuario) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    return {
      id: usuario.id,
      usuario: usuario.usuario,
      correoElectronico: usuario.correoElectronico,
      ciudadania_digital: usuario.ciudadaniaDigital,
      estado: usuario.estado,
      roles: await Promise.all(
        usuario.usuarioRol
          .filter((value) => value.estado === UsuarioRolEstado.ACTIVE)
          .map(async (usuarioRol) => {
            const { id, rol, nombre, descripcion } = usuarioRol.rol
            const modulos =
              await this.authorizationService.obtenerPermisosPorRol(rol)
            return {
              idRol: id,
              rol,
              nombre,
              descripcion,
              modulos,
            }
          })
      ),
      persona: usuario.persona,
    }
  }

  async obtenerPorId(idUsuario: string, transaccion?: EntityManager) {
    const usuario = await this.usuarioRepositorio.obtenerPorId(
      idUsuario,
      transaccion
    )
    if (!usuario) {
      throw new NotFoundException(Messages.NOT_FOUND_USER)
    }
    return usuario
  }

  async buscarUsuarioPorCI(persona: PersonaDto) {
    return await this.usuarioRepositorio.buscarUsuarioPorCI(
      persona.nroDocumento
    )
  }

  async actualizarContadorBloqueos(idUsuario: string, intento: number) {
    return await this.usuarioRepositorio.actualizarContadorBloqueos(
      idUsuario,
      intento
    )
  }

  async actualizarDatosBloqueo(
    idUsuario: string,
    codigo: string | null,
    fechaBloqueo: Date | null
  ) {
    return await this.usuarioRepositorio.actualizarDatosBloqueo(
      idUsuario,
      codigo,
      fechaBloqueo
    )
  }

  async actualizarDatosPersona(datosPersona: PersonaDto) {
    return await this.usuarioRepositorio.actualizarDatosPersona(datosPersona)
  }

  obtenerRolActual(
    roles: Array<{ idRol: string; rol: string }>,
    idRol: string | null | undefined
  ) {
    if (roles.length < 1) {
      throw new UnauthorizedException(`El usuario no cuenta con roles.`)
    }

    // buscar el primer rol
    if (!idRol) {
      return roles[0]
    }

    // buscar el rol activo
    const rol = roles.find((item) => item.idRol === idRol)
    if (!rol) {
      throw new UnauthorizedException(Messages.INVALID_ROLE)
    }
    return rol
  }

  async constrastarPersona(personaDto: PersonaDto, usuarioAuditoria: string) {
    const op = async (transaccion: EntityManager) => {
      const contrastacion = await this.segipServices.contrastarUsuario(
        personaDto,
        usuarioAuditoria,
        transaccion
      )
      const resultado =
        await this.personaRepositorio.buscarPersonaPorCI(personaDto)
      if (!resultado) {
        const persona = await this.personaRepositorio.crear(
          personaDto,
          usuarioAuditoria,
          transaccion
        )
        await this.iopServices.actualizar(
          contrastacion.iop,
          { metadata: { idPersona: persona.id, usado: false } },
          usuarioAuditoria,
          transaccion
        )
        return contrastacion
      }
      await this.iopServices.actualizar(
        contrastacion.iop,
        { metadata: { idPersona: resultado.id, usado: false } },
        usuarioAuditoria,
        transaccion
      )
      return contrastacion
    }
    return await this.usuarioRepositorio.runTransaction(op)
  }

  async validarPorRolYEntidad(
    sesion: SesionDto,
    idUsuario?: string,
    idEntidad?: string,
    transaccion?: EntityManager
  ) {
    let entidad
    if (idEntidad) {
      entidad = await this.entidadRepositorio.buscarPorId(
        idEntidad,
        transaccion
      )

      if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
      if (entidad.estado === EntidadEstado.INACTIVO)
        throw new NotFoundException(
          'No es posible realizar esta acción en una entidad inactiva'
        )
    }

    switch (sesion.nombreRol) {
      case RolEnum.ADMINISTRADOR:
        break
      case RolEnum.ADMINISTRADOR_PLATAFORMA: {
        const profundidad = entidad?.cierresDescendientes[0].profundidad
        if (profundidad !== 0)
          throw new BadRequestException('No tiene acceso a la entidad')

        break
      }
      case RolEnum.ADMINISTRADOR_ENTIDAD: {
        if (!sesion.idEntidad)
          throw new NotFoundException(Messages.NOT_FOUND_ENTITY)

        const esEntidadHijo =
          await this.entidadArbolService.esEntidadHijoDirecto(
            sesion.idEntidad,
            entidad.id,
            transaccion
          )
        if (!esEntidadHijo)
          throw new BadRequestException('No tiene acceso a la entidad')

        break
      }
      case RolEnum.ADMINISTRADOR_UNIDAD: {
        if (!sesion.idEntidad)
          throw new NotFoundException(Messages.NOT_FOUND_ENTITY)

        const esEntidadHijo = await this.entidadArbolService.esEntidadHijo(
          sesion.idEntidad,
          entidad.id,
          transaccion
        )
        if (!esEntidadHijo)
          throw new BadRequestException('No tiene acceso a la entidad')

        // Solo para actualizar se revisa la entidad registrada
        if (idUsuario) {
          const usuarioRoles =
            await this.usuarioRolRepositorio.obtenerRolesPorUsuario(
              idUsuario,
              transaccion
            )

          if (
            usuarioRoles.some(
              (uRol) => uRol.rol.rol === RolEnum.ADMINISTRADOR_UNIDAD
            )
          ) {
            const idEntidadRegistrado = usuarioRoles[0].idEntidad
            if (idEntidadRegistrado !== idEntidad)
              throw new NotFoundException(
                'No puede cambiar de entidad si tiene rol de Administrador de unidad'
              )
          }
        }
        break
      }
      default:
        throw new NotFoundException(Messages.INVALID_ROLE)
    }
  }

  async validarJerarquiaRolCreacion(
    roles: string[],
    rolSesionNombre: string,
    transaccion?: EntityManager
  ) {
    const rolesAsignar = await this.rolRepositorio.buscarPorIdsRoles(
      roles,
      transaccion
    )
    if (rolesAsignar.length !== roles.length)
      throw new NotFoundException(Messages.NOT_FOUND_ONE_OR_MORE_ROLES)

    const nombresAsignar = rolesAsignar.map((r) => r.rol)
    const rolesPermitidos = PermisosCreacion[rolSesionNombre] || []
    const todosPermitidos = nombresAsignar.every((rol) =>
      rolesPermitidos.includes(rol as RolEnum)
    )
    if (!todosPermitidos)
      throw new ForbiddenException(
        `El rol ${rolSesionNombre} no puede asignar uno o más de los roles seleccionados.`
      )
  }

  async crearUsuario(usuarioDto: any, sesion: SesionDto) {
    const { roles, iop, idEntidad, idsGrupos } = usuarioDto
    const rolesUnicos = [...new Set(roles)] as string[]

    const op = async (transaccion: EntityManager) => {
      await this.validarJerarquiaRolCreacion(
        rolesUnicos,
        sesion.nombreRol,
        transaccion
      )

      // Validar rol y entidad dependiendo de la sesion
      await this.validarPorRolYEntidad(
        sesion,
        undefined,
        idEntidad,
        transaccion
      )

      const iopContrastacion = await this.iopServices.obtenerPorId(
        iop,
        transaccion
      )

      const persona = await this.personaService.buscarPersonaId(
        iopContrastacion.metadata?.idPersona,
        transaccion
      )

      let usuario
      usuario = await this.usuarioRepositorio.buscarUsuarioPorCIEstado(
        persona.nroDocumento,
        transaccion
      )

      if (usuario) {
        await this.validarRolesExistentesYEntidad(
          usuario.id,
          idEntidad,
          transaccion
        )

        // Actualizar usuario existente
        await this.usuarioRepositorio.actualizar(
          usuario.id,
          { estado: UsuarioEstado.ACTIVE },
          sesion.usuarioAuditoria,
          transaccion
        )
      }

      if (!usuario) {
        // No existe el usuario se crear uno nuevo
        const contrasena = TextService.generateShortRandomText()
        usuario = await this.usuarioRepositorio.crear(
          persona.id,
          {
            contrasena: await TextService.encrypt(contrasena),
            usuario: persona.nroDocumento,
            estado: UsuarioEstado.ACTIVE,
          },
          sesion.usuarioAuditoria,
          transaccion
        )
      }

      const rolSolicitante = await this.rolRepositorio.buscarPorNombresRoles(
        [RolEnum.SOLICITANTE],
        transaccion
      )

      await this.actualizarRolesPorRolYEntidad(
        {
          id: usuario.id,
          roles: rolesUnicos,
          idEntidad: idEntidad ?? undefined,
        },
        sesion,
        rolSolicitante.map((rol) => rol.id),
        transaccion
      )

      // Si es operador se le puede asignar grupos al crear el usuario
      if (sesion.nombreRol === RolEnum.ADMINISTRADOR_UNIDAD) {
        await this.grupoUsuarioService.asignarMultiplesGrupos(
          idsGrupos,
          usuario.id,
          sesion.usuarioAuditoria,
          transaccion
        )
      }

      await this.iopServices.actualizar(
        iop,
        { metadata: { idPersona: persona.id, usado: true } },
        sesion.usuarioAuditoria,
        transaccion
      )
      return { id: usuario.id, estado: usuario.estado }
    }
    return await this.usuarioRepositorio.runTransaction(op)
  }

  async validarRolesExistentesYEntidad(
    idUsuario: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const usuarioRegistrado =
      await this.usuarioRolRepositorio.buscarUsuarioRegistrado(
        idUsuario,
        transaccion
      )

    const rolesUsuario = usuarioRegistrado.map((u) => u.rol.rol as RolEnum)

    // Si el usuario existente ya tiene alguno de estos roles no se puede agregar mas
    if (
      rolesUsuario.includes(RolEnum.ADMINISTRADOR) ||
      rolesUsuario.includes(RolEnum.ADMINISTRADOR_PLATAFORMA) ||
      rolesUsuario.includes(RolEnum.ADMINISTRADOR_ENTIDAD)
    ) {
      throw new ConflictException(Messages.INVALID_ROLE_FOR_USER)
    }

    /* Se le puede agregar el rol administrador de unidad siempre y cuando solo tenga 
      los roles operador || supervisor y ademas este en la misma entidad de esos roles*/
    if (usuarioRegistrado.some((item) => item.idEntidad)) {
      const rolesPermitidos = [RolEnum.OPERADOR, RolEnum.SUPERVISOR]
      const soloEsOperadorSupervisor = usuarioRegistrado.every(
        ({ rol, idEntidad: idEntidadRegistrado }) =>
          rol.rol === RolEnum.SOLICITANTE ||
          (rolesPermitidos.includes(rol.rol as RolEnum) &&
            idEntidadRegistrado === idEntidad)
      )

      if (!soloEsOperadorSupervisor)
        throw new PreconditionFailedException(
          `${Messages.USER_ALREADY_REGISTERED}`
        )
    }
  }

  async obtenerUsuariosPorEntidad(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.usuarioRepositorio.obtenerUsuariosPorEntidad(
      idEntidad,
      transaccion
    )
  }

  async obtenerUsuariosPorEntidades(
    idsEntidad: Array<string>,
    transaccion?: EntityManager
  ) {
    return await this.usuarioRepositorio.obtenerUsuariosPorEntidades(
      idsEntidad,
      transaccion
    )
  }

  async obtenerEntidadPorUsuarioRol(
    idUsuario: string,
    idRol: string,
    transaccion?: EntityManager
  ) {
    const usuarioRol = await this.rolRepositorio.obtenerEntidadPorUsuarioRol(
      idUsuario,
      idRol,
      transaccion
    )
    if (!usuarioRol) throw new NotFoundException(Messages.NOT_FOUND_ROLE)
    const esUnidadCertificadora = usuarioRol.entidad
      ? await this.entidadArbolService.esUnidadCertificadora(
          usuarioRol.entidad.id
        )
      : false
    return {
      entidad: usuarioRol.entidad,
      esUnidadCertificadora,
      rol: usuarioRol.rol,
      usuario: usuarioRol.usuario,
    }
  }

  async inactivarUsuarioEntidad(
    idUsuario: string,
    idEntidad: string,
    sesion: SesionDto
  ) {
    const op = async (transaccion: EntityManager) => {
      this.verificarPermisos(idUsuario, sesion.usuarioAuditoria)
      const usuarioRol =
        await this.usuarioRolRepositorio.obtenerRolesEstadoPorUsuario(
          idUsuario,
          RolEstado.ACTIVE,
          transaccion
        )

      if (usuarioRol.length === 0) {
        throw new NotFoundException(Messages.INVALID_USER)
      }

      if (idEntidad !== usuarioRol[0].idEntidad!) {
        throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
      }

      await this.validarPorRolYEntidad(
        sesion,
        undefined,
        idEntidad,
        transaccion
      )

      return await this.usuarioRolRepositorio.inactivarUsuarioEntidad(
        idUsuario,
        sesion.usuarioAuditoria,
        idEntidad,
        transaccion
      )
    }
    return await this.usuarioRepositorio.runTransaction(op)
  }

  async inactivarUsuarioAdministradorPlataforma(
    idUsuario: string,
    sesion: SesionDto
  ) {
    const op = async (transaccion: EntityManager) => {
      this.verificarPermisos(idUsuario, sesion.usuarioAuditoria)
      const administradorPlataforma =
        await this.usuarioRolRepositorio.obtenerRolAdministradorPlataformaPorUsuario(
          idUsuario,
          RolEstado.ACTIVE,
          transaccion
        )

      if (!administradorPlataforma)
        throw new ForbiddenException(Messages.INVALID_USER)

      return await this.usuarioRolRepositorio.inactivarUsuarioEntidad(
        idUsuario,
        sesion.usuarioAuditoria,
        undefined,
        transaccion
      )
    }
    return await this.usuarioRepositorio.runTransaction(op)
  }

  async activarUsuarioEntidad(
    idUsuario: string,
    idEntidad: string,
    sesion: SesionDto
  ) {
    const op = async (transaccion: EntityManager) => {
      this.verificarPermisos(idUsuario, sesion.usuarioAuditoria)
      const usuarioRol =
        await this.usuarioRolRepositorio.obtenerRolesEstadoPorUsuario(
          idUsuario,
          RolEstado.INACTIVE,
          transaccion
        )
      if (usuarioRol.length === 0) {
        throw new NotFoundException(Messages.INVALID_USER)
      }

      await this.validarPorRolYEntidad(
        sesion,
        undefined,
        idEntidad,
        transaccion
      )

      if (idEntidad !== usuarioRol[0].idEntidad!) {
        throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
      }
      return await this.usuarioRolRepositorio.activarUsuarioEntidad(
        idUsuario,
        sesion.usuarioAuditoria,
        idEntidad,
        transaccion
      )
    }
    return await this.usuarioRepositorio.runTransaction(op)
  }

  async activarUsuarioAdministradorPlataforma(
    idUsuario: string,
    sesion: SesionDto
  ) {
    const op = async (transaccion: EntityManager) => {
      this.verificarPermisos(idUsuario, sesion.usuarioAuditoria)
      const administradorPlataforma =
        await this.usuarioRolRepositorio.obtenerRolAdministradorPlataformaPorUsuario(
          idUsuario,
          RolEstado.INACTIVE,
          transaccion
        )

      if (!administradorPlataforma)
        throw new ForbiddenException(Messages.INVALID_USER)

      return await this.usuarioRolRepositorio.activarUsuarioEntidad(
        idUsuario,
        sesion.usuarioAuditoria,
        undefined,
        transaccion
      )
    }
    return await this.usuarioRepositorio.runTransaction(op)
  }

  async actualizarMultiple(
    idsUsuarioRol: Array<string>,
    usuarioDto: Partial<ActualizarUsuarioRolDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.usuarioRepositorio.actualizarUsuarioRolMultiple(
      idsUsuarioRol,
      usuarioDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerUsuarioOperador(sesion: SesionDto, transaccion?: EntityManager) {
    if (!sesion.idEntidad)
      throw new NotFoundException(Messages.NOT_FOUND_ENTITY)

    switch (sesion.nombreRol) {
      case RolEnum.ADMINISTRADOR_UNIDAD: {
        const arbolEntidad = await this.entidadArbolService.obtenerArbol(
          sesion.idEntidad,
          transaccion
        )
        const entidades = arbolEntidad.obtenerRamaComoObjetos(sesion.idEntidad)
        return await this.usuarioRepositorio.obtenerUsuariosOperadoresPorEntidades(
          entidades.map((item) => item.id),
          transaccion
        )
      }
      case RolEnum.SUPERVISOR: {
        return await this.usuarioRepositorio.obtenerUsuariosOperadoresPorEntidades(
          [sesion.idEntidad],
          transaccion
        )
      }
      default:
        throw new ForbiddenException(Messages.EXCEPTION_UNAUTHORIZED)
    }
  }
}
