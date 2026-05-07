import { BaseService } from '@/common/base'
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { GrupoRepository } from '../repository/grupo.repository'
import { EntityManager } from 'typeorm'
import { Messages } from '@/common/constants/response-messages'
import {
  ActualizarGrupoDto,
  CrearGrupoDto,
  GrupoDto,
  FiltroGrupoDto,
} from '../dto/grupo.dto'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { GrupoUsuarioService } from './grupo-usuario.service'
import { idUsuariosDto } from '@/core/usuario/dto/usuario.dto'
import { MaquinaGrupo } from '@/common/transitions/machines/maquina-grupo'
import { TransicionEstadoService } from '@/common/transitions/validar-transicion-estado.service'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import {
  GrupoEstado,
  GrupoUsuarioEstado,
} from '../../../application/flujo/constant'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'

@Injectable()
export class GrupoService extends BaseService {
  constructor(
    @Inject(GrupoRepository) private grupoRepository: GrupoRepository,
    private grupoUsuarioService: GrupoUsuarioService,
    private usuarioRolRepository: UsuarioRolRepository
  ) {
    super()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    const grupo = await this.grupoRepository.buscarPorId(id, transaccion)
    if (!grupo) {
      throw new NotFoundException(Messages.NOT_FOUND_GROUP)
    }
    return grupo
  }

  async buscarPorNombre(
    nombre: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const grupo = await this.grupoRepository.buscarPorNombre(
      nombre,
      idEntidad,
      transaccion
    )
    if (!grupo) {
      throw new NotFoundException(Messages.NOT_FOUND_GROUP)
    }
    return grupo
  }

  @TransaccionOpcional(GrupoRepository)
  async crear(
    idEntidad: string,
    grupoDto: CrearGrupoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nuevoGrupo: GrupoDto = {
      nombre: grupoDto.nombre,
      descripcion: grupoDto.descripcion,
      idEntidad: idEntidad,
    }

    const grupo = await this.grupoRepository.crear(
      nuevoGrupo,
      usuarioAuditoria,
      transaccion
    )

    await this.grupoUsuarioService.crearMultiples(
      grupo.id,
      { idUsuarios: grupoDto.idUsuarios } as idUsuariosDto,
      usuarioAuditoria,
      transaccion
    )

    return { id: grupo.id }
  }

  async desasignarUsuario(idGrupoUsuario: string, usuarioAuditoria: string) {
    const resultado = await this.grupoUsuarioService.inactivar(
      idGrupoUsuario,
      usuarioAuditoria
    )
    return resultado
  }

  async actualizarDatos(
    id: string,
    idEntidad: string,
    grupoDto: ActualizarGrupoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const grupo = await this.grupoRepository.buscarPorId(id, transaccion)
    if (!grupo) {
      throw new NotFoundException(Messages.NOT_FOUND_GROUP)
    }

    const actualizarGrupo: GrupoDto = {
      nombre: grupoDto.nombre as string,
      descripcion: grupoDto.descripcion,
      idEntidad: idEntidad,
    }

    // En publicado solo se actualiza la lista de grupos
    if (grupo.estado !== GrupoEstado.PUBLICADO) {
      await this.grupoRepository.actualizar(
        grupo.id,
        actualizarGrupo,
        usuarioAuditoria,
        transaccion
      )
    }

    await this.grupoUsuarioService.crearMultiples(
      grupo.id,
      { idUsuarios: grupoDto.idUsuarios } as idUsuariosDto,
      usuarioAuditoria,
      transaccion
    )
    return { finalizado: true }
  }

  async listar(idEntidad: string, filtroGrupoDto: FiltroGrupoDto) {
    const listado = await this.grupoRepository.listar(idEntidad, filtroGrupoDto)

    const grupos = listado[0]
    const cantidad = listado[1]

    const gruposFiltrado = grupos.map((grupo) => ({
      id: grupo.id,
      nombre: grupo.nombre,
      descripcion: grupo.descripcion,
      idUsuarios: grupo.grupoUsuario
        ? grupo.grupoUsuario.map((grupoUsuario) => grupoUsuario.idUsuario)
        : [],
      idEntidad: grupo.idEntidad,
      estado: grupo.estado,
    }))

    const otro: [any, number] = [gruposFiltrado, cantidad]

    return otro
  }

  async listarSimple(idEntidad: string) {
    return await this.grupoRepository.listarSimple(idEntidad)
  }

  async listarUsuarios(idGrupo: string, paginacion: PaginacionQueryDto) {
    return await this.grupoUsuarioService.listarUsuariosPorGrupo(
      idGrupo,
      paginacion
    )
  }

  async listarOperadoresPorIdGrupo(
    idGrupo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.usuarioRolRepository.obtenerOperadoresPorIdGrupo(
      idGrupo,
      idEntidad,
      transaccion
    )
  }

  @TransaccionOpcional(GrupoRepository)
  async publicar(
    idGrupo: string,
    transicion: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const grupo = await this.grupoRepository.buscarPorId(idGrupo, transaccion)
    if (!grupo) {
      throw new NotFoundException(Messages.NOT_FOUND_GROUP)
    }
    const maquinaGrupo = new MaquinaGrupo(grupo.estado)
    const estadoTransicion = TransicionEstadoService.validarTransicion(
      maquinaGrupo,
      transicion
    )
    return await this.grupoRepository.actualizar(
      grupo.id,
      { estado: estadoTransicion },
      usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(GrupoRepository)
  async despublicar(
    idGrupo: string,
    transicion: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const grupo = await this.grupoRepository.buscarPorId(idGrupo, transaccion)
    if (!grupo) {
      throw new NotFoundException(Messages.NOT_FOUND_GROUP)
    }
    const maquinaGrupo = new MaquinaGrupo(grupo.estado)
    const estadoTransicion = TransicionEstadoService.validarTransicion(
      maquinaGrupo,
      transicion
    )
    return await this.grupoRepository.actualizar(
      grupo.id,
      { estado: estadoTransicion },
      usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(GrupoRepository)
  async borrar(
    idGrupo: string,
    transicion: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const grupo = await this.grupoRepository.buscarPorId(idGrupo, transaccion)
    if (!grupo) {
      throw new NotFoundException(Messages.NOT_FOUND_GROUP)
    }
    const maquinaGrupo = new MaquinaGrupo(grupo.estado)
    const estadoTransicion = TransicionEstadoService.validarTransicion(
      maquinaGrupo,
      transicion
    )

    const usuarios = await this.grupoUsuarioService.listarPorGrupo(
      idGrupo,
      transaccion
    )

    if (usuarios?.length > 0) {
      const hayActivos = usuarios.some(
        (usuario) => usuario.estado === GrupoUsuarioEstado.ACTIVE
      )

      if (hayActivos) {
        throw new ConflictException(Messages.EXCEPTION_DELETE_GROUP)
      }
    }

    return await this.grupoRepository.actualizar(
      grupo.id,
      { estado: estadoTransicion },
      usuarioAuditoria,
      transaccion
    )
  }
  async crearGrupoSolicitante(
    idEntidad: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const tienGrupoSolicitante =
      await this.grupoRepository.obtenerGrupoSolicitenteDeUnaUnidad(
        idEntidad,
        transaccion
      )
    if (tienGrupoSolicitante) {
      throw new PreconditionFailedException(
        'La unidad ya cuenta con un grupo solicitante por defecto'
      )
    }

    const newGrupoSolicitante =
      await this.grupoRepository.crearGrupoSolicitante(
        {
          idEntidad: idEntidad,
          nombre: 'SOLICITANTE',
          descripcion: 'Grupo especifico para solicitantes',
        },
        usuarioAuditoria,
        transaccion
      )

    return { id: newGrupoSolicitante.id }
  }

  async listarGruposPorIdUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    return await this.grupoRepository.listarGruposDeUnUsuario(
      idUsuario,
      transaccion
    )
  }
}
