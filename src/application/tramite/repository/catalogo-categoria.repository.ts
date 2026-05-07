import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { CatalogoCategoriaDto } from '../dto'
import { CatalogoCategoria } from '../entity/catalogo-categoria.entity'

@Injectable()
export class CatalogoCategoriaRepository {
  constructor(private dataSource: DataSource) {}

  async insertar(
    categoriasDto: CatalogoCategoriaDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const res = await (transaccion ?? this.dataSource)
      .getRepository(CatalogoCategoria)
      .insert(
        categoriasDto.map((categoriaDto) => {
          return new CatalogoCategoria({
            ...categoriaDto,
            usuarioCreacion: usuarioAuditoria,
          })
        })
      )
    const ids = res.identifiers.map((item) => item.id)
    return { ids: ids }
  }

  async buscarPorIdsCategoria(
    idsCategorias: number[],
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoCategoria)
      .createQueryBuilder('catalogo-categoria')
      .select(['catalogo-categoria.id', 'catalogo-categoria.idCategoria'])
      .where('catalogo-categoria.idCategoria in (:...idsCategorias)', {
        idsCategorias,
      })
      .getMany()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
