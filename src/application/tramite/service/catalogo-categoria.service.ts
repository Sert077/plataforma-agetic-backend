import { BaseService } from '@/common/base'
import { Inject, Injectable } from '@nestjs/common'
import { CatalogoCategoriaRepository } from '../repository/catalogo-categoria.repository'
import { GobBoService } from '@/core/external-services/gobbo/gobbo.service'
import { EntityManager } from 'typeorm'
import {
  CatalogoCategoriaEstado,
  CatalogoTramiteCategoriaEstado,
} from '@/application/entidad/constants'
import { TramiteCategoriasSincro } from '../interfaces/TramiteCategoriaSincro'
import { CatalogoCategoriaDto, CatalogoTramiteCategoriaDto } from '../dto'
import { CatalogoTramiteCategoriaRepository } from '../repository/catalogo-tramite-categoria.repository'

@Injectable()
export class CatalogoCategoriaService extends BaseService {
  constructor(
    @Inject(CatalogoCategoriaRepository)
    private readonly catalogoCategoriaRepository: CatalogoCategoriaRepository,
    @Inject(CatalogoTramiteCategoriaRepository)
    private readonly catalogoTramiteCategoriaRepository: CatalogoTramiteCategoriaRepository,
    private readonly gobBoService: GobBoService
  ) {
    super()
  }

  async sincronizarTramitesCategorias(
    usuarioAuditoria: string,
    datosAsincronizar: TramiteCategoriasSincro[]
  ) {
    const catalogoTramitesCategoriasDto: CatalogoTramiteCategoriaDto[] = []
    await Promise.all(
      datosAsincronizar.map(async (dato) => {
        const categorias = dato.categorias
          .split(',')
          .map((item) => parseInt(item, 10))
        const categoriasIds =
          await this.catalogoCategoriaRepository.buscarPorIdsCategoria(
            categorias
          )
        const ids = categoriasIds.map((dato) => dato.id)
        ids.forEach((idCategoria) => {
          catalogoTramitesCategoriasDto.push({
            idCatalogoTramite: dato.id_tramite,
            idCatalogoCategoria: idCategoria,
            estado: CatalogoTramiteCategoriaEstado.ACTIVO,
          })
        })
        dato.categorias = ids.toString()
      })
    )

    return await this.catalogoTramiteCategoriaRepository.insertar(
      catalogoTramitesCategoriasDto,
      usuarioAuditoria
    )
  }

  async sincronizarCategorias(usuarioAuditoria: string) {
    const op = async (transaccion: EntityManager) => {
      const categorias = await this.gobBoService.obtenerCategorias()
      const catalogoCategoriaDto: CatalogoCategoriaDto[] = []
      for (const categoria of categorias) {
        catalogoCategoriaDto.push({
          idCategoria: categoria.id,
          nombre: categoria.nombre,
          slug: categoria.slug,
          descripcion: categoria.descripcion,
          estado: CatalogoCategoriaEstado.SINCRONIZADO,
        })
      }
      return await this.catalogoCategoriaRepository.insertar(
        await this.excluirCatalogoCategoriasGuardadas(
          catalogoCategoriaDto,
          transaccion
        ),
        usuarioAuditoria,
        transaccion
      )
    }
    return await this.catalogoCategoriaRepository.runTransaction(op)
  }

  private async excluirCatalogoCategoriasGuardadas(
    catalogoCategoriaDto: CatalogoCategoriaDto[],
    transaccion?: EntityManager
  ) {
    const categoriasEncontradas =
      await this.catalogoCategoriaRepository.buscarPorIdsCategoria(
        catalogoCategoriaDto.map((categoria) => {
          return categoria.idCategoria
        }),
        transaccion
      )
    const categoriasGuardadas = {}
    for (const categoria of categoriasEncontradas) {
      categoriasGuardadas[categoria.idCategoria] = categoria
    }
    return catalogoCategoriaDto.filter((categoria) => {
      return !categoriasGuardadas[categoria.idCategoria]
    })
  }
}
