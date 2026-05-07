import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'

import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { TramiteProductoEstado } from '../constants'
import { TramitePaso } from './tramite-paso.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(TramiteProductoEstado))
@Entity({
  name: 'tramite-productos',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class TramiteProducto extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'identificador único del producto',
  })
  id: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    comment: 'La descripción del producto',
    length: 500,
  })
  descripcion: string

  @Column({
    name: 'codigo',
    type: 'varchar',
    comment: 'El código del producto',
    length: 10,
  })
  codigo: string

  @Column({
    name: 'precio_unitario',
    type: 'decimal',
    precision: 10,
    scale: 2,
    comment: 'El precio unitario del producto',
  })
  precioUnitario: number

  @Column({
    name: 'unidad_medida',
    type: 'int',
    comment: 'La unidad de medida del producto',
  })
  unidadMedida: number

  @Column({
    name: 'cantidad',
    type: 'int',
    comment: 'Cantidad de producto',
  })
  cantidad: number

  @Column({
    name: 'id_tramite_paso',
    type: 'uuid',
    nullable: false,
  })
  idTramitePaso: string

  @ManyToOne(() => TramitePaso, (tramitePaso) => tramitePaso.tramiteProductos, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_tramite_paso', referencedColumnName: 'id' })
  tramitePaso: TramitePaso

  constructor(data?: Partial<TramiteProducto>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramiteProductoEstado.ACTIVO
  }
}
