import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { CrearTramiteProductoDto } from '../dto'
import { TramiteProducto } from '../entity/tramite-producto.entity'

@Injectable()
export class TramiteProductoRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    idTramitePaso: string,
    crearProductoDto: CrearTramiteProductoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteProducto)
      .save(
        new TramiteProducto({
          ...crearProductoDto,
          usuarioCreacion: usuarioAuditoria,
          idTramitePaso,
        })
      )
  }

  async crearProductos(
    productosDto: CrearTramiteProductoDto[],
    idTramitePaso: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const repository = (transaccion ?? this.dataSource).getRepository(
      TramiteProducto
    )

    const productos = productosDto.map(
      (productoDto) =>
        new TramiteProducto({
          ...productoDto,
          usuarioCreacion: usuarioAuditoria,
          idTramitePaso,
        })
    )

    return await repository.save(productos)
  }

  async listarPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteProducto)
      .createQueryBuilder('tramiteProducto')
      .select([
        'tramiteProducto.id',
        'tramiteProducto.codigo',
        'tramiteProducto.descripcion',
        'tramiteProducto.precioUnitario',
        'tramiteProducto.unidadMedida',
        'tramiteProducto.cantidad',
      ])
      .where({ idTramitePaso })

    return await query.getMany()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
