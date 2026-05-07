import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm'

import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { CatalogoEntidadEstado } from '../constants'

dotenv.config()

@Check(UtilService.buildStatusCheck(CatalogoEntidadEstado))
@Entity({
  name: 'catalogo-entidades',
  schema: process.env.DB_SCHEMA_ENTIDADES,
})
export class CatalogoEntidad extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la entidad',
  })
  id: string

  @Column({
    name: 'denominacion',
    type: 'varchar',
    comment: 'Nombre de la entidad',
    nullable: false,
    length: 250,
  })
  denominacion: string

  @Column({
    name: 'sigla',
    type: 'varchar',
    comment: 'Sigla de la entidad',
    nullable: false,
    unique: true,
    length: 250,
  })
  sigla: string

  @Column({
    name: 'logo',
    type: 'varchar',
    comment: 'Logo de la entidad',
    nullable: true,
  })
  logo: string

  @Column({
    name: 'codigo',
    type: 'integer',
    comment: 'Código de la entidad',
    nullable: true,
  })
  codigo: number

  @Column({
    name: 'id_entidad',
    type: 'integer',
    comment: 'Id de la entidad sincronizada  de Gob.bo',
    nullable: true,
  })
  idEntidad: number

  constructor(data?: Partial<CatalogoEntidad>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || CatalogoEntidadEstado.ACTIVO
  }
}
