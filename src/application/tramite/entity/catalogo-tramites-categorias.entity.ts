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
import { CatalogoTramiteCategoriaEstado } from '../../entidad/constants'
import { CatalogoCategoria } from './catalogo-categoria.entity'
import { CatalogoTramite } from './catalogo-tramite.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(CatalogoTramiteCategoriaEstado))
@Entity({
  name: 'catalogo-tramites-categorias',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class CatalogoTramiteCategoria extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del tramite categoría',
  })
  id: string

  @Column({
    name: 'id_catalogo_categoria',
    type: 'uuid',
    comment: 'Clave foránea de catalogo categorías',
    nullable: false,
  })
  idCatalogoCategoria: string

  @ManyToOne(
    () => CatalogoCategoria,
    (catalogoCategoria) => catalogoCategoria.catalogoTramiteCategoria,
    {
      nullable: false,
    }
  )
  @JoinColumn({
    name: 'id_catalogo_categoria',
    referencedColumnName: 'id',
  })
  catalogoCategoria: CatalogoCategoria

  @Column({
    name: 'id_catalogo_tramite',
    type: 'uuid',
    comment: 'Clave foránea de catalogo trámites',
    nullable: false,
  })
  idCatalogoTramite: string

  @ManyToOne(
    () => CatalogoTramite,
    (catalogoTramite) => catalogoTramite.catalogoTramiteCategoria,
    {
      nullable: false,
    }
  )
  @JoinColumn({
    name: 'id_catalogo_tramite',
    referencedColumnName: 'id',
  })
  catalogoTramite: CatalogoTramite

  constructor(data?: Partial<CatalogoTramiteCategoria>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || CatalogoTramiteCategoriaEstado.ACTIVO
  }
}
