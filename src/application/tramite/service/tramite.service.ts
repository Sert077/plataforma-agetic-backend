import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'
import { TramiteRepository } from '../repository/tramite.repository'
import { CatalogoTramiteService } from './catalogo-tramite.service'
import { SesionDto, SesionEntidadDto } from '@/common/dto/sesion.dto'
import { Tramite } from '../entity/tramite.entity'
import { BaseService } from '../../../common/base'
import {
  ActualizarDto,
  BodyConfigurarTramiteDto,
  CrearTramiteDto,
  HomologarTramiteDto,
} from '../dto/tramite.dto'
import { MaquinaTramite } from '@/common/transitions/machines/maquina-tramite'
import { TransicionEstadoService } from '@/common/transitions/validar-transicion-estado.service'
import { TramiteEstado } from '../constants'
import { BadRequestException } from '@nestjs/common'
import { FlujoRepository } from '@/application/flujo/repository'
import { RolEnum } from '@/core/authorization/rol.enum'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'

@Injectable()
export class TramiteService extends BaseService {
  constructor(
    @Inject(TramiteRepository)
    private readonly tramiteRepository: TramiteRepository,
    private readonly catalogoTramiteService: CatalogoTramiteService,
    private readonly entidadArbolService: EntidadArbolService,
    private flujoRepository: FlujoRepository
  ) {
    super()
  }

  async crear(tramiteDto: CrearTramiteDto, sesion: SesionEntidadDto) {
    const nuevoTramite = await this.tramiteRepository.crear(
      { ...tramiteDto, idEntidad: sesion.idEntidad },
      sesion.usuarioAuditoria
    )
    return nuevoTramite
  }

  async homologar(
    idTramite: string,
    tramiteDto: HomologarTramiteDto,
    transicion: string,
    sesion: SesionEntidadDto
  ) {
    const op = async (transaccion: EntityManager) => {
      const tramite = await this.obtenerTramite(
        idTramite,
        sesion.idEntidad,
        transaccion
      )

      const maquinaTramite = new MaquinaTramite(tramite.estado)
      TransicionEstadoService.validarTransicion(maquinaTramite, transicion)

      const tramites = await this.catalogoTramiteService.listaSimple(
        sesion,
        transaccion
      )
      const tramiteCatalogo = tramites.find(
        (item) => item.id === tramiteDto.idCatalogoTramite
      )
      if (!tramiteCatalogo) {
        throw new NotFoundException(
          'No se puede homologar el trámite debido a que no se encontró en el catálogo de trámites'
        )
      }
      const actualTramite: Partial<CrearTramiteDto> = {
        idCatalogoTramite: tramiteCatalogo.id,
      }

      if (tramiteDto.modificar) {
        Object.assign(actualTramite, {
          nombre: tramiteCatalogo.nombre,
          descripcion: tramiteCatalogo.descripcion,
          sigla: tramiteCatalogo.sigla,
        })
      }

      return await this.tramiteRepository.actualizar(
        tramite.id,
        actualTramite,
        sesion.usuarioAuditoria,
        transaccion
      )
    }
    return await this.tramiteRepository.runTransaction(op)
  }

  async buscarPorId(idTramite: string, transaccion?: EntityManager) {
    const tramite = await this.tramiteRepository.buscarPorId(
      idTramite,
      transaccion
    )
    if (!tramite) throw new NotFoundException(Messages.NOT_FOUND_PROCEDURE)

    return tramite
  }

  async obtenerTramite(
    idTramite: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const tramite = await this.tramiteRepository.buscarPorIdYEntidad(
      idTramite,
      idEntidad,
      transaccion
    )
    if (!tramite) {
      throw new NotFoundException(Messages.NOT_FOUND_PROCEDURE)
    }
    return tramite
  }

  async listar(filtroTramiteDto: PaginacionQueryDto, sesion: SesionEntidadDto) {
    const resultado = await this.tramiteRepository.listar(
      filtroTramiteDto,
      sesion.idEntidad
    )
    if (resultado.length > 0) return resultado
    return [[], 0] as [Tramite[], number]
  }

  async listarSimple(idEntidad: string) {
    const resultado = await this.tramiteRepository.listarSimple(idEntidad)
    return resultado
  }

  async listarPublicadosSegunRol(
    sesion: SesionDto,
    transaccion?: EntityManager
  ) {
    switch (sesion.nombreRol) {
      case RolEnum.ADMINISTRADOR_PLATAFORMA:
        return await this.tramiteRepository.listarPublicados(transaccion)
      case RolEnum.ADMINISTRADOR_ENTIDAD: {
        // Obtener el ids de todas las unidades de la entidad
        if (!sesion.idEntidad)
          throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
        const arbolEntidad = await this.entidadArbolService.obtenerArbol(
          sesion.idEntidad,
          transaccion
        )
        const entidades = arbolEntidad.obtenerRamaComoObjetos(sesion.idEntidad)
        const idsEntidades = entidades.map((item) => item.id)
        return await this.tramiteRepository.listarPublicadosPorEntidades(
          idsEntidades,
          transaccion
        )
      }
      case RolEnum.ADMINISTRADOR_UNIDAD:
      case RolEnum.SUPERVISOR:
        if (!sesion.idEntidad)
          throw new NotFoundException(Messages.NOT_FOUND_ENTITY)
        return await this.tramiteRepository.listarPublicadosPorEntidades(
          [sesion.idEntidad], // idUnidad
          transaccion
        )
      default:
        throw new ForbiddenException(Messages.EXCEPTION_UNAUTHORIZED)
    }
  }

  async actualizar(
    idTramite: string,
    tramiteDto: ActualizarDto,
    sesion: SesionEntidadDto
  ) {
    const op = async (transaccion: EntityManager) => {
      const tramite = await this.obtenerTramite(
        idTramite,
        sesion.idEntidad,
        transaccion
      )

      if (tramite.estado === TramiteEstado.PUBLICADO) {
        throw new BadRequestException(
          'No se puede editar un trámite publicado.'
        )
      }

      if (!tramiteDto.sigla) {
        tramiteDto.sigla = ''
      } else {
        tramiteDto.sigla = tramiteDto.sigla.toUpperCase()
      }
      if (!tramiteDto.descripcion) {
        tramiteDto.descripcion = ''
      }
      await this.tramiteRepository.actualizar(
        tramite.id,
        tramiteDto,
        sesion.usuarioAuditoria,
        transaccion
      )
      return { id: tramite.id }
    }
    return await this.tramiteRepository.runTransaction(op)
  }

  async publicar(
    idTramite: string,
    transicion: string,
    sesion: SesionEntidadDto
  ) {
    const op = async (transaccion: EntityManager) => {
      const tramite = await this.obtenerTramite(
        idTramite,
        sesion.idEntidad,
        transaccion
      )
      if (!tramite) {
        throw new NotFoundException(Messages.NOT_FOUND_PROCEDURE)
      }

      const flujosPublicados =
        await this.flujoRepository.obtenerFlujosPublicadosPorIdTramite(
          idTramite,
          false, // Flujos normales no de rectificación
          transaccion
        )
      if (flujosPublicados.length === 0) {
        throw new PreconditionFailedException(
          'No se puede publicar el trámite, no tiene flujos publicados'
        )
      }

      const maquinaTramite = new MaquinaTramite(tramite.estado)
      const transicionEstado = TransicionEstadoService.validarTransicion(
        maquinaTramite,
        transicion
      )

      await this.tramiteRepository.actualizar(
        tramite.id,
        {
          estado: transicionEstado,
        },
        sesion.usuarioAuditoria,
        transaccion
      )
      return { id: tramite.id }
    }
    return await this.tramiteRepository.runTransaction(op)
  }

  async despublicar(
    idTramite: string,
    transicion: string,
    sesion: SesionEntidadDto
  ) {
    const op = async (transaccion: EntityManager) => {
      const tramite = await this.obtenerTramite(
        idTramite,
        sesion.idEntidad,
        transaccion
      )
      if (!tramite) {
        throw new NotFoundException(Messages.NOT_FOUND_PROCEDURE)
      }

      const maquinaTramite = new MaquinaTramite(tramite.estado)
      const transicionEstado = TransicionEstadoService.validarTransicion(
        maquinaTramite,
        transicion
      )
      const resultado = await this.tramiteRepository.actualizar(
        tramite.id,
        { estado: transicionEstado },
        sesion.usuarioAuditoria,
        transaccion
      )
      return resultado
    }
    return await this.tramiteRepository.runTransaction(op)
  }

  async borrado(
    idTramite: string,
    transicion: string,
    sesion: SesionEntidadDto
  ) {
    const op = async (transaccion: EntityManager) => {
      const tramite = await this.obtenerTramite(
        idTramite,
        sesion.idEntidad,
        transaccion
      )
      if (!tramite) {
        throw new NotFoundException(Messages.NOT_FOUND_PROCEDURE)
      }

      const maquinaTramite = new MaquinaTramite(tramite.estado)
      const transicionEstado = TransicionEstadoService.validarTransicion(
        maquinaTramite,
        transicion
      )
      await this.tramiteRepository.actualizar(
        tramite.id,
        { estado: transicionEstado },
        sesion.usuarioAuditoria,
        transaccion
      )
      return { id: tramite.id }
    }
    return await this.tramiteRepository.runTransaction(op)
  }

  async listarTramitesDisponiblesEnPlataforma() {
    const resultado =
      await this.flujoRepository.listarTramitesDisponiblesEnPlataforma()
    return resultado
  }

  async configurarTramite(
    idTramite: string,
    configurarData: BodyConfigurarTramiteDto,
    session: SesionEntidadDto
  ) {
    const resultado = await this.actualizar(
      idTramite,
      { metadata: configurarData },
      session
    )

    return resultado
  }

  async obtenerFlujosPublicados(
    idTramite: string,
    idFlujo: string,
    transaccion?: EntityManager
  ) {
    const flujo = await this.flujoRepository.buscarPorId(
      idFlujo,
      idTramite,
      transaccion
    )
    if (!flujo) throw new NotFoundException(Messages.NOT_FOUND_FLOW)

    return await this.flujoRepository.obtenerFlujosPublicadosPorIdTramite(
      idTramite,
      flujo.rectificacion,
      transaccion
    )
  }
}
