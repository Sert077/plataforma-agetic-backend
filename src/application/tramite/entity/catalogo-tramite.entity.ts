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
import { CatalogoTramiteEstado } from '../constants'
import { Tramite } from './tramite.entity'
import { CatalogoTramiteCategoria } from './catalogo-tramites-categorias.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(CatalogoTramiteEstado))
@Entity({
  name: 'catalogo-tramites',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class CatalogoTramite extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la entidad',
  })
  id: string

  @Column({
    name: 'slug_tramite',
    type: 'varchar',
    comment: 'Slug del trámite',
    nullable: false,
    length: 1000,
  })
  slugTramite: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    comment: 'Nombre del trámite',
    nullable: false,
    length: 1000,
  })
  nombre: string

  @Column({
    name: 'sigla',
    type: 'varchar',
    comment: 'Sigla del trámite',
    nullable: true,
    length: 250,
  })
  sigla: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    comment: 'Descripción del trámite',
    nullable: true,
    length: 2000,
  })
  descripcion: string

  @Column({
    name: 'id_entidad',
    type: 'integer',
    comment: 'Id de la entidad',
    nullable: false,
  })
  idEntidad: number

  @Column({
    name: 'id_tramite',
    type: 'integer',
    comment: 'Id del trámite',
    nullable: false,
  })
  idTramite: number

  @Column({
    name: 'categorias',
    type: 'varchar',
    comment: 'Las categorías',
    nullable: true,
    length: 2000,
  })
  categorias: string

  @OneToMany(() => Tramite, (tramite) => tramite.catalogoTramite)
  tramite: Tramite[]

  @OneToMany(
    () => CatalogoTramiteCategoria,
    (catalogoTramCat) => catalogoTramCat.catalogoTramite
  )
  catalogoTramiteCategoria: CatalogoTramiteCategoria[]

  constructor(data?: Partial<CatalogoTramite>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || CatalogoTramiteEstado.ACTIVO
  }
}
