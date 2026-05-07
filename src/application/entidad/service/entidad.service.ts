import { ConfigService } from '@nestjs/config'
import { BaseService } from '@/common/base'
import { EntityManager } from 'typeorm'
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'

import { TransicionEstadoService } from '@/common/transitions/validar-transicion-estado.service'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { MaquinaEntidad } from '@/common/transitions/machines/maquina-entidad'
import { UsuarioService } from '../../../core/usuario/service/usuario.service'
import { Messages } from '../../../common/constants/response-messages'
import { SesionDto, SesionEntidadDto } from '@/common/dto/sesion.dto'
import { UsuarioRolEstado } from '@/core/authorization/constant'
import { RolEnum } from '../../../core/authorization/rol.enum'
import { EntidadArbolService } from './entidad-arbol.service'
import { FiltroEntidadDto } from '../dtos'
import { PeticionService } from './peticion.service'
import { ArchivoService } from './archivo.service'
import { ActualizarEntidadDto, EntidadDto, NuevaEntidadDto } from '../dtos'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { TipoArchivoEntidad } from '../constants'
import { CierreDto } from '../dtos'
import {
  CatalogoEntidadRepository,
  CierreRepository,
  EntidadRepository,
} from '../repository'
import { PROFUNDIDAD_UNIDAD_CERTIFICADORA } from '@/common/constants'

@Injectable()
export class EntidadService extends BaseService {
  constructor(
    @Inject(EntidadRepository)
    private readonly entidadRepository: EntidadRepository,
    @Inject(CatalogoEntidadRepository)
    private readonly catalogoEntidadRepository: CatalogoEntidadRepository,
    @Inject(CierreRepository)
    private readonly cierreRepository: CierreRepository,
    private readonly entidadArbolService: EntidadArbolService,
    private readonly peticionService: PeticionService,
    private readonly usuarioService: UsuarioService,
    private readonly archivoService: ArchivoService,
    private readonly configService: ConfigService,
    private readonly grupoService: GrupoService
  ) {
    super()
  }

  @TransaccionOpcional(EntidadRepository)
  async existeSigla(
    sigla: string,
    transaccion?: EntityManager,
    excepcion?: string
  ) {
    const entidad = await this.entidadRepository.buscarPorSigla(
      sigla,
      transaccion,
      excepcion
    )
    const catalogoEntidad = await this.catalogoEntidadRepository.buscarPorSigla(
      sigla,
      transaccion
    )

    if (entidad || catalogoEntidad)
      throw new NotFoundException(`Ya existe una entidad con la sigla ${sigla}`)
  }

  @TransaccionOpcional(EntidadRepository)
  async crear(
    entidadDto: EntidadDto,
    sesion: SesionEntidadDto,
    files: BufferedFile[],
    transaccion?: EntityManager
  ) {
    await this.existeUnidadPorNombreOSigla(
      sesion.idEntidad,
      { nombre: entidadDto?.nombre, sigla: entidadDto.sigla },
      transaccion
    )

    await this.validarRolYEntidad(sesion, undefined, transaccion)
    const { entidad } = await this.usuarioService.obtenerEntidadPorUsuarioRol(
      sesion.usuarioAuditoria,
      sesion.idRol,
      transaccion
    )
    await this.validarCrecimientoHorizontal(entidad.id, transaccion)
    const nuevaEntidad = await this.entidadRepository.crear(
      entidadDto,
      sesion.usuarioAuditoria,
      transaccion
    )
    await this.grupoService.crearGrupoSolicitante(
      nuevaEntidad.id,
      sesion.usuarioAuditoria,
      transaccion
    )
    if (files.length > 0) {
      try {
        if (files[0]) {
          await this.archivoService.guardar(
            nuevaEntidad.id,
            TipoArchivoEntidad.LOGO,
            files[0],
            sesion.usuarioAuditoria,
            false,
            transaccion
          )
        }

        if (files[1]) {
          await this.archivoService.guardar(
            nuevaEntidad.id,
            TipoArchivoEntidad.MARCA_DE_AGUA,
            files[1],
            sesion.usuarioAuditoria,
            false,
            transaccion
          )
        }
      } catch (error) {
        this.logger.error(`Error al guardar archivos: ${error.message}`)
        throw error
      }
    }

    const ancestro = await this.cierreRepository.obtenerEntidadRaiz(
      entidad.id,
      transaccion
    )
    if (!ancestro) {
      throw new NotFoundException(Messages.EXCEPTION_NODO_INICIO)
    }

    const cierreDto = new CierreDto()
    cierreDto.idDescendiente = nuevaEntidad.id
    cierreDto.idAncestro = ancestro.id
    cierreDto.idRaiz = ancestro.id

    if (entidad.id) {
      const profundidadMaxima: number =
        (await this.cierreRepository.obtenerProfundidad(
          entidad.id,
          transaccion
        )) + 1
      cierreDto.profundidad = profundidadMaxima
    } else {
      cierreDto.profundidad = 1
    }

    await this.cierreRepository.crear(
      cierreDto,
      sesion.usuarioAuditoria,
      transaccion
    )
    sesion.idEntidad = nuevaEntidad.id
    await this.peticionService.crearServicioSegip(sesion, transaccion)
    return { idEntidad: nuevaEntidad.id }
  }

  @TransaccionOpcional(EntidadRepository)
  async obtenerEntidad(
    idEntidad: string,
    transaccion?: EntityManager,
    sesion?: SesionDto
  ) {
    const entidad = await this.entidadRepository.buscarPorId(
      idEntidad,
      transaccion
    )
    if (!entidad) {
      throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
    }
    if (sesion)
      await this.validarRolYEntidad(sesion, idEntidad, transaccion, true)
    return entidad
  }

  @TransaccionOpcional(EntidadRepository)
  async actualizar(
    idEntidad: string,
    entidadDto: ActualizarEntidadDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    await this.validarRolYEntidad(sesion, idEntidad, transaccion, true)
    await this.existeAgenciaPorNombreOSigla(
      sesion.idEntidad,
      entidadDto,
      transaccion,
      idEntidad
    )
    const entidad = await this.obtenerEntidad(idEntidad, transaccion)
    const actualizarEntidad = await this.entidadRepository.actualizar(
      entidad.id,
      entidadDto,
      sesion.usuarioAuditoria,
      transaccion
    )
    return actualizarEntidad
  }

  async listar(
    idUsuario: string,
    idRol: string,
    filtroEntidadDto: FiltroEntidadDto
  ) {
    const { entidad, rol } =
      await this.usuarioService.obtenerEntidadPorUsuarioRol(idUsuario, idRol)
    if (!entidad && rol.rol === RolEnum.ADMINISTRADOR_PLATAFORMA) {
      const resultado =
        await this.entidadRepository.obtenerEntidadesRaices(filtroEntidadDto)
      return resultado
    }
    if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
    const arbolEntidad = await this.entidadArbolService.obtenerArbol(entidad.id)
    if (entidad && rol.rol === RolEnum.ADMINISTRADOR_ENTIDAD) {
      const nodos = arbolEntidad.obtenerHijosDirectosPaginado(entidad.id)
      const ids = nodos[0].map((nodo) => {
        return nodo.id
      })
      return await this.entidadRepository.listar(filtroEntidadDto, ids)
    }

    const nodos = await arbolEntidad.obtenerRamaPaginado(entidad.id)
    const ids = nodos[0].map((nodo) => {
      return nodo.id
    })
    return await this.entidadRepository.listar(filtroEntidadDto, ids)
  }

  async listarAgencias(idEntidad: string) {
    const arbolEntidad = await this.entidadArbolService.obtenerArbol(idEntidad)
    const nodos = arbolEntidad.obtenerRamaPaginado(idEntidad)
    const ids = nodos[0].map((nodo) => nodo.id)
    return await this.entidadRepository.listarTodos(ids)
  }

  @TransaccionOpcional(EntidadRepository)
  async activar(
    idEntidadHijo: string,
    transicion: string,
    sesion: SesionDto,
    transaccion?: EntityManager
  ) {
    await this.validarRolYEntidad(sesion, idEntidadHijo, transaccion, true)
    const entidad = await this.obtenerEntidad(idEntidadHijo, transaccion)
    if (
      sesion.nombreRol === RolEnum.ADMINISTRADOR_ENTIDAD ||
      sesion.nombreRol === RolEnum.ADMINISTRADOR_UNIDAD
    )
      await this.entidadArbolService.obtenerEntidadPadre(
        idEntidadHijo,
        transaccion
      )
    const maquinaEntidad = new MaquinaEntidad(entidad.estado)
    const transicionEstado = TransicionEstadoService.validarTransicion(
      maquinaEntidad,
      transicion
    )
    const actualizarEntidad = await this.entidadRepository.actualizar(
      entidad.id,
      { estado: transicionEstado },
      sesion.usuarioAuditoria,
      transaccion
    )
    return actualizarEntidad
  }

  @TransaccionOpcional(EntidadRepository)
  async inactivar(
    idEntidadHijo: string,
    transicion: string,
    sesion: SesionDto,
    transaccion?: EntityManager
  ) {
    await this.validarRolYEntidad(sesion, idEntidadHijo, transaccion, true)
    const entidad = await this.obtenerEntidad(idEntidadHijo, transaccion)
    const maquinaEntidad = new MaquinaEntidad(entidad.estado)
    const transicionEstado = TransicionEstadoService.validarTransicion(
      maquinaEntidad,
      transicion
    )
    await this.inactivarEnCascada(
      idEntidadHijo,
      transicionEstado,
      sesion.usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(EntidadRepository)
  async validarUsuariosYEntidadesActivas(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const usuariosEntidad = await this.usuarioService.obtenerUsuariosPorEntidad(
      idEntidad,
      transaccion
    )
    if (usuariosEntidad.length > 0)
      throw new NotFoundException(Messages.DELETE_ENTITY_USER)
    const entidadeshijas = await this.entidadArbolService.obtenerEntidadesHijas(
      idEntidad,
      transaccion,
      true
    )
    if (entidadeshijas.length > 1)
      throw new NotFoundException(Messages.DELETE_ENTITY_DEPENDENCY)
  }

  @TransaccionOpcional(EntidadRepository)
  async inactivarEnCascada(
    idEntidad: string,
    transicionEstado: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const entidades = await this.entidadArbolService.obtenerEntidadesHijas(
      idEntidad,
      transaccion
    )
    const usuariosEntidad =
      await this.usuarioService.obtenerUsuariosPorEntidades(
        entidades.map((entidad) => entidad.id),
        transaccion
      )
    const listaUsuarios = usuariosEntidad
      .map((usuarioEntidad) => usuarioEntidad.usuarioRol.map((item) => item.id))
      .join()
      .split(',')
    if (listaUsuarios[0] !== '')
      await this.usuarioService.actualizarMultiple(
        listaUsuarios,
        { estado: UsuarioRolEstado.INACTIVE },
        usuarioAuditoria,
        transaccion
      )
    await this.entidadRepository.actualizarMultiple(
      entidades.map((entidad) => entidad.id),
      { estado: transicionEstado },
      usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(EntidadRepository)
  async borrar(
    idEntidadHijo: string,
    transicion: string,
    sesion: SesionDto,
    transaccion?: EntityManager
  ) {
    await this.validarRolYEntidad(sesion, idEntidadHijo, transaccion, true)
    const entidad = await this.obtenerEntidad(idEntidadHijo, transaccion)
    const maquinaEntidad = new MaquinaEntidad(entidad.estado)
    const transicionEstado = TransicionEstadoService.validarTransicion(
      maquinaEntidad,
      transicion
    )
    await this.validarUsuariosYEntidadesActivas(entidad.id, transaccion)
    const usuariosEntidad = await this.usuarioService.obtenerUsuariosPorEntidad(
      entidad.id,
      transaccion
    )
    if (usuariosEntidad.length > 0)
      throw new NotFoundException(Messages.DELETE_ENTITY_USER)
    const entidadeshijas = await this.entidadArbolService.obtenerEntidadesHijas(
      entidad.id,
      transaccion
    )
    if (entidadeshijas.length > 1)
      throw new NotFoundException(Messages.DELETE_ENTITY_DEPENDENCY)
    const actualizarEntidad = await this.entidadRepository.actualizar(
      entidad.id,
      { estado: transicionEstado },
      sesion.usuarioAuditoria,
      transaccion
    )
    return actualizarEntidad
  }

  @TransaccionOpcional(EntidadRepository)
  async actualizarUnidad(
    idEntidad: string,
    entidadDto: ActualizarEntidadDto,
    sesion: SesionEntidadDto,
    files: BufferedFile[],
    transaccion?: EntityManager
  ) {
    await this.existeUnidadPorNombreOSigla(
      sesion.idEntidad,
      { nombre: entidadDto?.nombre, sigla: entidadDto.sigla },
      transaccion,
      idEntidad
    )
    await this.validarRolYEntidad(sesion, idEntidad, transaccion, true)
    const entidad = await this.entidadRepository.obtenerUnidad(
      idEntidad,
      transaccion
    )
    if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)

    // Obtener archivos
    const archivos = await this.archivoService.obtenerLogoYMarcaPorEntidad(
      idEntidad,
      transaccion
    )

    if (archivos?.logo && files[0])
      await this.archivoService.modificar(
        {
          idArchivo: archivos.logo.id,
          idEntidad,
          file: files[0],
        },
        sesion.usuarioAuditoria,
        transaccion
      )

    if (archivos?.marca && files[1])
      await this.archivoService.modificar(
        {
          idArchivo: archivos.marca.id,
          idEntidad,
          file: files[1],
        },
        sesion.usuarioAuditoria,
        transaccion
      )

    await this.entidadRepository.actualizar(
      entidad.id,
      { nombre: entidadDto.nombre, sigla: entidadDto.sigla },
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: entidad.id }
  }

  async validarCrecimientoHorizontal(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const arbol = await this.entidadArbolService.obtenerArbol(
      idEntidad,
      transaccion
    )
    const hijos = arbol.obtenerHijosDirectos(idEntidad)
    if (
      hijos.length >=
      Number(this.configService.get('MAX_DEPTH_ENTITY_WIDTH') ?? 5)
    ) {
      throw new NotFoundException(Messages.ENTITY_DEPENDENCY_LIMIT)
    }
  }

  async existeAgenciaPorNombreOSigla(
    idEntidad: string,
    entidad: { nombre?: string; sigla?: string },
    transaccion?: EntityManager,
    idEntidadExcepcion: string = ''
  ) {
    const agencias = await this.entidadArbolService.obtenerEntidadesHijas(
      idEntidad,
      transaccion
    )
    if (entidad.nombre) {
      const existeNombre = agencias.find((agencia) => {
        return (
          agencia.nombre === entidad.nombre && agencia.id !== idEntidadExcepcion
        )
      })
      if (existeNombre)
        throw new ConflictException(Messages.REPEATED_AGENCY_NAME)
    }

    if (entidad.sigla) {
      const existeSigla = agencias.find((agencia) => {
        return (
          agencia.sigla === entidad.sigla && agencia.id !== idEntidadExcepcion
        )
      })
      if (existeSigla)
        throw new ConflictException(Messages.REPEATED_AGENCY_SIGLA)
    }
  }

  async existeUnidadPorNombreOSigla(
    idEntidad: string,
    entidad: { nombre?: string; sigla?: string },
    transaccion?: EntityManager,
    idEntidadExcepcion: string = ''
  ) {
    const unidades = await this.entidadArbolService.obtenerEntidadesHijas(
      idEntidad,
      transaccion
    )
    if (entidad.nombre) {
      const existeNombre = unidades.find((unidad) => {
        return (
          unidad.nombre === entidad.nombre && unidad.id !== idEntidadExcepcion
        )
      })
      if (existeNombre) throw new ConflictException(Messages.REPEATED_UNIT_NAME)
    }

    if (entidad.sigla) {
      const existeSigla = unidades.find((unidad) => {
        return (
          unidad.sigla === entidad.sigla && unidad.id !== idEntidadExcepcion
        )
      })
      if (existeSigla) throw new ConflictException(Messages.REPEATED_UNIT_SIGLA)
    }
  }

  @TransaccionOpcional(EntidadRepository)
  async crearEntidad(
    nuevaEntidad: NuevaEntidadDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    await this.validarRolYEntidad(sesion, undefined, transaccion)
    await this.existeAgenciaPorNombreOSigla(
      sesion.idEntidad,
      nuevaEntidad,
      transaccion
    )
    const entidadActual = await this.obtenerEntidad(
      nuevaEntidad.idEntidad,
      transaccion
    )
    if (
      entidadActual.cierresDescendientes[0]?.profundidad + 1 ===
      Number(this.configService.get('MAX_DEPTH_ENTITY'))
    )
      throw new NotFoundException(
        'No es posible crear entidades dependientes en este nivel'
      )
    await this.validarCrecimientoHorizontal(entidadActual.id, transaccion)
    const entidadMismaSigla = await this.entidadRepository.buscarPorSigla(
      nuevaEntidad.sigla,
      transaccion
    )
    if (entidadMismaSigla)
      throw new NotFoundException(Messages.REPEATED_ENTITY_SIGLA)
    const entidad = await this.entidadRepository.crear(
      nuevaEntidad,
      sesion.usuarioAuditoria,
      transaccion
    )
    const entidadRaiz = await this.entidadArbolService.obtenerEntidadRaiz(
      nuevaEntidad.idEntidad,
      transaccion
    )
    await this.cierreRepository.crear(
      {
        idAncestro: entidadActual.id,
        idDescendiente: entidad.id,
        idRaiz: entidadRaiz.id,
        profundidad: entidadActual.cierresDescendientes[0].profundidad + 1,
      },
      sesion.usuarioAuditoria,
      transaccion
    )
    return entidad
  }

  @TransaccionOpcional(EntidadRepository)
  async obtenerOrganigrama(
    idUsuario: string,
    idRol: string,
    transaccion?: EntityManager
  ) {
    const { entidad } = await this.usuarioService.obtenerEntidadPorUsuarioRol(
      idUsuario,
      idRol,
      transaccion
    )
    const arbolEntidad = await this.entidadArbolService.obtenerArbol(
      entidad.id,
      transaccion
    )
    return arbolEntidad.obtenerOrganigrama(entidad.id)
  }

  @TransaccionOpcional(EntidadRepository)
  async obtenerImagenes(idEntidad: string, transaccion?: EntityManager) {
    const entidad = await this.entidadRepository.buscarPorId(
      idEntidad,
      transaccion
    )

    if (!entidad) {
      throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
    }

    const archivos = await this.archivoService.obtenerLogoYMarcaPorEntidad(
      idEntidad,
      transaccion
    )

    let logo, marca
    if (archivos?.logo)
      logo = await this.archivoService.obtener(
        archivos.logo.id,
        idEntidad,
        transaccion
      )

    if (archivos?.marca)
      marca = await this.archivoService.obtener(
        archivos.marca.id,
        idEntidad,
        transaccion
      )

    return {
      logo: { ...logo, type: 'logo' },
      marca: { ...marca, type: 'marca' },
    }
  }

  @TransaccionOpcional(EntidadRepository)
  async validarRolYEntidad(
    sesion: SesionDto,
    idEntidadHijo?: string,
    transaccion?: EntityManager,
    esActualizar: boolean = false
  ) {
    let entidad
    if (idEntidadHijo) {
      entidad = await this.entidadRepository.buscarPorId(
        idEntidadHijo,
        transaccion
      )
    }
    if (esActualizar && !entidad)
      throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
    switch (sesion.nombreRol) {
      case RolEnum.ADMINISTRADOR_PLATAFORMA: {
        this.validarRolAdminPlataforma(
          entidad?.cierresDescendientes[0]?.profundidad
        )
        break
      }
      case RolEnum.ADMINISTRADOR_ENTIDAD: {
        if (!sesion.idEntidad)
          throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
        if (!idEntidadHijo) return
        await this.validarRolAdminEntidad(
          sesion.idEntidad,
          idEntidadHijo,
          transaccion
        )
        break
      }
      case RolEnum.ADMINISTRADOR_UNIDAD: {
        if (!sesion.idEntidad)
          throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
        if (!idEntidadHijo) return
        await this.validarRolAdminUnidad(
          sesion.idEntidad,
          idEntidadHijo,
          transaccion
        )
        break
      }
      default:
        throw new UnauthorizedException(Messages.EXCEPTION_UNAUTHORIZED)
    }
  }

  validarRolAdminPlataforma(profundidad?: number) {
    if (profundidad !== 0)
      throw new UnauthorizedException(Messages.EXCEPTION_UNAUTHORIZED)
  }

  async validarRolAdminEntidad(
    idEntidadPadre: string,
    idEntidadHijo: string,
    transaccion?: EntityManager
  ) {
    const esEntidadHijo = await this.entidadArbolService.esEntidadHijoDirecto(
      idEntidadPadre,
      idEntidadHijo,
      transaccion
    )
    if (!esEntidadHijo)
      throw new UnauthorizedException(Messages.EXCEPTION_UNAUTHORIZED)
  }

  async validarRolAdminUnidad(
    idEntidadPadre: string,
    idEntidadHijo: string,
    transaccion?: EntityManager
  ) {
    const esEntidadHijo = await this.entidadArbolService.esEntidadHijo(
      idEntidadPadre,
      idEntidadHijo,
      transaccion,
      idEntidadPadre
    )
    if (!esEntidadHijo)
      throw new UnauthorizedException(Messages.EXCEPTION_UNAUTHORIZED)
  }

  async obtenerArbolEntidad(idEntidad: string, transaccion?: EntityManager) {
    return await this.entidadArbolService.obtenerArbolEntidad(
      idEntidad,
      transaccion
    )
  }

  async listarEntidadRaices() {
    const resultado = await this.entidadRepository.obtenerTodasEntidadesRaices()
    return resultado
  }

  async listarUnidad(idEntidad: string) {
    const arbolEntidad = await this.entidadArbolService.obtenerArbol(idEntidad)
    const nodos = await arbolEntidad.obtenerRamaPaginado(idEntidad)
    const ids = nodos[0].map((nodo: any) => {
      if (nodo.cierre.profundidad === 1) {
        return nodo.id
      }
    })
    return await this.entidadRepository.obtenerUnidadesPorEntidad(ids)
  }

  async esUnidadCertificadora(idEntidad: string, transaccion?: EntityManager) {
    const cierre = await this.cierreRepository.obtenerCierrePorIdEntidad(
      idEntidad,
      transaccion
    )
    if (!cierre) {
      throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
    }
    return cierre.profundidad === PROFUNDIDAD_UNIDAD_CERTIFICADORA
  }

  async sonEntidadesHijas(
    idEntidadPadre: string,
    idsEntidadesHijos: string[],
    transaccion?: EntityManager
  ) {
    const arbol = await this.entidadArbolService.obtenerArbol(
      idEntidadPadre,
      transaccion
    )
    const entidades = arbol.obtenerRamaComoObjetos(idEntidadPadre)
    return idsEntidadesHijos.every((id) =>
      entidades.some((entidad) => entidad.id === id)
    )
  }

  @TransaccionOpcional(EntidadRepository)
  async listarPorRol(sesion: SesionDto, transaccion?: EntityManager) {
    const entidad = sesion.idEntidad
      ? await this.entidadRepository.buscarPorId(sesion.idEntidad, transaccion)
      : null

    switch (sesion.nombreRol) {
      case RolEnum.ADMINISTRADOR_PLATAFORMA: {
        return await this.listarEntidadRaices()
      }
      case RolEnum.ADMINISTRADOR_ENTIDAD: {
        if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
        const arbolEntidad = await this.entidadArbolService.obtenerArbol(
          entidad.id,
          transaccion
        )
        const unidades = arbolEntidad.obtenerHijosDirectos(entidad.id)
        return unidades
      }
      case RolEnum.ADMINISTRADOR_UNIDAD: {
        if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
        const arbolEntidad = await this.entidadArbolService.obtenerArbol(
          entidad.id,
          transaccion
        )
        const entidades = arbolEntidad.obtenerRamaComoObjetos(entidad.id)
        return entidades
      }
      case RolEnum.SUPERVISOR: {
        // Devuelve su misma entidad
        if (!entidad) throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
        return [entidad]
      }
      default:
        throw new UnauthorizedException(Messages.EXCEPTION_UNAUTHORIZED)
    }
  }

  async obtenerEntidadesPorId(
    ids: string[],
    idEntidadRaiz?: string,
    tipo?: string,
    transaccion?: EntityManager
  ) {
    const entidades = await this.entidadRepository.obtenerEntidadesPorId(
      ids,
      idEntidadRaiz,
      tipo,
      transaccion
    )

    this.logger.info('Entidad', entidades)

    if (entidades.length !== ids.length)
      throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
    return entidades
  }
}
