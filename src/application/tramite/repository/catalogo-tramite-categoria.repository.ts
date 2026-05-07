import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { CatalogoTramiteCategoriaDto } from '../dto'
import { CatalogoTramiteCategoria } from '../entity/catalogo-tramites-categorias.entity'

@Injectable()
export class CatalogoTramiteCategoriaRepository {
  constructor(private dataSource: DataSource) {}

  async insertar(
    catalogosTramCategDto: CatalogoTramiteCategoriaDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const res = await (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramiteCategoria)
      .insert(
        catalogosTramCategDto.map((catalogoTramCategDto) => {
          return new CatalogoTramiteCategoria({
            ...catalogoTramCategDto,
            usuarioCreacion: usuarioAuditoria,
          })
        })
      )
    const ids = res.identifiers.map((item) => item.id)
    return { ids }
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
