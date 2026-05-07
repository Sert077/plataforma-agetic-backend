import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { CatalogoTramiteRepository } from '../repository/catalogo-tramite.repository'
import { GobBoService } from '../../../core/external-services/gobbo/gobbo.service'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { CatalogoTramiteEstado, tipoTramiteEnum } from '../constants'
import { TramiteRepository } from '../repository/tramite.repository'
import { Messages } from '@/common/constants/response-messages'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { Tramite } from '../entity/tramite.entity'
import { BaseService } from '../../../common/base'
import { TramiteDto } from '../dto/tramite.dto'
import { CatalogoTramiteDto, HabilitarTramiteDto } from '../dto'
import { CatalogoCategoriaService } from './catalogo-categoria.service'
import { TramiteCategoriasSincro } from '../interfaces/TramiteCategoriaSincro'

@Injectable()
export class CatalogoTramiteService extends BaseService {
  constructor(
    @Inject(CatalogoTramiteRepository)
    private readonly catalogoTramiteRepository: CatalogoTramiteRepository,
    @Inject(TramiteRepository)
    private readonly tramiteRepository: TramiteRepository,
    private readonly entidadArbolService: EntidadArbolService,
    private readonly gobBoService: GobBoService,
    private readonly catalogoCategoriaService: CatalogoCategoriaService
  ) {
    super()
  }

  async obtenerPorId(id: string, transaccion?: EntityManager) {
    const tramiteCatalogo = await this.catalogoTramiteRepository.buscarPorId(
      id,
      transaccion
    )
    if (!tramiteCatalogo) {
      throw new NotFoundException(Messages.NOT_FOUND_PROCEDURE_CATALOG)
    }
    return tramiteCatalogo
  }

  async sincronizarTramites2(sesion: SesionEntidadDto) {
    const op = async (transaccion: EntityManager) => {
      const entidad = await this.entidadArbolService.obtenerEntidadRaiz(
        sesion.idEntidad,
        transaccion
      )
      const catalogoTramiteDto: CatalogoTramiteDto[] = []
      let salida = true
      while (salida) {
        const { tramites, total } =
          await this.gobBoService.obtenerTramitesPorSoloEntidad(
            entidad.idEntidadGobBo
          )
        for (const tramite of tramites) {
          catalogoTramiteDto.push({
            descripcion: tramite.descripcion,
            idEntidad: tramite.id_entidad,
            idTramite: tramite.id_tramite,
            nombre: tramite.nombre,
            sigla: tramite.sigla,
            slugTramite: tramite.slug_tramite,
            categorias: tramite.categorias?.toString(),
            estado: CatalogoTramiteEstado.SINCRONIZADO,
          })
        }
        salida = catalogoTramiteDto.length < total
      }

      const respuesta = await this.catalogoTramiteRepository.save(
        await this.excluirTramitesGuardados(catalogoTramiteDto, transaccion),
        sesion.usuarioAuditoria,
        transaccion
      )

      if (respuesta.length > 0) {
        await this.sincronizarCategorias(sesion.usuarioAuditoria, respuesta)
      }
      const ids = respuesta.map((res) => res.id_tramite)
      return { ids }
    }
    return await this.catalogoTramiteRepository.runTransaction(op)
  }

  async sincronizarCategorias(
    usuarioAuditoria: string,
    tramites: TramiteCategoriasSincro[]
  ) {
    const resultado =
      await this.catalogoCategoriaService.sincronizarCategorias(
        usuarioAuditoria
      )
    if (resultado.ids.length > 0) {
      await this.sincronizarTramitesCategorias(usuarioAuditoria, tramites)
    }
    return resultado
  }

  async sincronizarTramitesCategorias(
    usuarioAuditoria: string,
    tramites: TramiteCategoriasSincro[]
  ) {
    const resultado =
      await this.catalogoCategoriaService.sincronizarTramitesCategorias(
        usuarioAuditoria,
        tramites
      )
    return resultado
  }

  async sincronizarTramites(sesion: SesionEntidadDto) {
    const op = async (transaccion: EntityManager) => {
      const entidad = await this.entidadArbolService.obtenerEntidadRaiz(
        sesion.idEntidad,
        transaccion
      )
      const catalogoTramiteDto: CatalogoTramiteDto[] = []
      let salida = true
      let pagina = 1
      while (salida) {
        const { tramites, total } =
          await this.gobBoService.obtenerTramitesPorEntidad({
            idEntidad: entidad.idEntidadGobBo,
            tipoTramite: tipoTramiteEnum.TRC,
            limite: 50,
            pagina,
          })
        for (const tramite of tramites) {
          catalogoTramiteDto.push({
            descripcion: tramite.descripcion,
            idEntidad: tramite.id_entidad,
            idTramite: tramite.id_tramite,
            nombre: tramite.nombre,
            sigla: tramite.sigla,
            slugTramite: tramite.slug_tramite,
            estado: CatalogoTramiteEstado.SINCRONIZADO,
          })
        }
        salida = catalogoTramiteDto.length < total
        pagina += 1
      }
      return await this.catalogoTramiteRepository.insertar(
        await this.excluirTramitesGuardados(catalogoTramiteDto, transaccion),
        sesion.usuarioAuditoria,
        transaccion
      )
    }
    return await this.catalogoTramiteRepository.runTransaction(op)
  }

  private async excluirTramitesGuardados(
    catalogoTramiteDto: CatalogoTramiteDto[],
    transaccion?: EntityManager
  ) {
    const ids = catalogoTramiteDto.map((tramite) => {
      return tramite.idTramite
    })
    const tramitesEncontrados =
      ids.length > 0
        ? await this.catalogoTramiteRepository.buscarPorIdsTramite(
            ids,
            transaccion
          )
        : []
    const tramitesGuardados = {}
    for (const tramite of tramitesEncontrados) {
      tramitesGuardados[tramite.idTramite] = tramite
    }
    return catalogoTramiteDto.filter((tramite) => {
      return !tramitesGuardados[tramite.idTramite]
    })
  }

  async listar(filtroTramiteDto: PaginacionQueryDto, idEntidad: string) {
    const entidad = await this.entidadArbolService.obtenerEntidadRaiz(idEntidad)
    const resultado = await this.catalogoTramiteRepository.listar(
      filtroTramiteDto,
      entidad.idEntidadGobBo
    )
    return resultado
  }

  async listaSimple(sesion: SesionEntidadDto, transaccion?: EntityManager) {
    const entidad = await this.entidadArbolService.obtenerEntidadRaiz(
      sesion.idEntidad,
      transaccion
    )
    const resultado = await this.catalogoTramiteRepository.listaSimple(
      entidad.idEntidadGobBo,
      transaccion
    )
    return resultado
  }

  async habilitar(habilitarDto: HabilitarTramiteDto, sesion: SesionEntidadDto) {
    habilitarDto.idEntidad = sesion.idEntidad
    const op = async (transaccion: EntityManager) => {
      const catalogoTramites =
        habilitarDto.idsTramites.length > 0
          ? await this.catalogoTramiteRepository.buscarPorIds(
              habilitarDto.idsTramites,
              transaccion
            )
          : []
      const tramites: TramiteDto[] = []
      for (const tramite of catalogoTramites) {
        if (!tramite['tramite']) {
          tramites.push({
            nombre: tramite.nombre,
            descripcion: tramite.descripcion,
            esHomologado: true,
            idCatalogoTramite: tramite.id,
            idEntidad: habilitarDto.idEntidad,
            sigla: tramite.sigla,
          } as Tramite)
          await this.gobBoService.obtenerTramiteDetalle(tramite.idTramite)
        }
      }
      if (tramites.length > 0) {
        const tramitesGuardados = await this.tramiteRepository.insertar(
          tramites,
          sesion.usuarioAuditoria,
          transaccion
        )
        return tramitesGuardados
      }
    }
    return await this.catalogoTramiteRepository.runTransaction(op)
  }
}
