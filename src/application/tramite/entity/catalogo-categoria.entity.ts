import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'

import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { CatalogoCategoriaEstado } from '../../entidad/constants'
import { CatalogoTramiteCategoria } from './catalogo-tramites-categorias.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(CatalogoCategoriaEstado))
@Entity({
  name: 'catalogo-categorias',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class CatalogoCategoria extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la categoría',
  })
  id: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    comment: 'Nombre de la categoría',
    nullable: false,
    length: 250,
  })
  nombre: string

  @Column({
    name: 'slug',
    type: 'varchar',
    comment: 'Slug de la categoría',
    nullable: false,
    unique: true,
    length: 250,
  })
  slug: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    comment: 'Descripción de la categoría',
    nullable: true,
  })
  descripcion: string

  @Column({
    name: 'icono',
    type: 'varchar',
    comment: 'Ícono de la categoría',
    nullable: true,
  })
  icono: string

  @Column({
    name: 'id_categoria',
    type: 'integer',
    comment: 'Id de la categoría sincronizada de Gob.bo',
    nullable: true,
  })
  idCategoria: number

  @OneToMany(
    () => CatalogoTramiteCategoria,
    (catalogoTramCat) => catalogoTramCat.catalogoCategoria
  )
  catalogoTramiteCategoria: CatalogoTramiteCategoria[]

  constructor(data?: Partial<CatalogoCategoria>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || CatalogoCategoriaEstado.ACTIVO
  }
}
