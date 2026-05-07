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
import { CierreEstado } from '../constants'
import { Entidad } from './entidad.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(CierreEstado))
@Entity({
  name: 'cierres',
  schema: process.env.DB_SCHEMA_ENTIDADES,
})
export class Cierre extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la tabla de cierre',
  })
  id: string

  @Column({
    name: 'profundidad',
    type: 'integer',
    nullable: false,
  })
  profundidad: number

  @Column({
    name: 'id_ancestro',
    type: 'uuid',
    nullable: true,
  })
  idAncestro: string

  @Column({
    name: 'id_descendiente',
    type: 'uuid',
    nullable: false,
  })
  idDescendiente: string

  @Column({
    name: 'id_raiz',
    type: 'uuid',
    nullable: false,
  })
  idRaiz: string

  @ManyToOne(() => Entidad, (entidad) => entidad.cierresAncestros, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_ancestro', referencedColumnName: 'id' })
  ancestro: Entidad

  @ManyToOne(() => Entidad, (entidad) => entidad.cierresDescendientes, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_descendiente', referencedColumnName: 'id' })
  descendiente: Entidad

  @ManyToOne(() => Entidad, (entidad) => entidad.cierreRaices, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_raiz', referencedColumnName: 'id' })
  raiz: Entidad

  constructor(data?: Partial<Cierre>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || CierreEstado.ACTIVO
  }
}
