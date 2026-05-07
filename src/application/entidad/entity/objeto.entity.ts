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

import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { UtilService } from '@/common/lib/util.service'
import { EstadoObjeto, TipoComponente } from '../constants'
import { Entidad } from './entidad.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(EstadoObjeto))
@Check(UtilService.buildCheck('tipo_componente', TipoComponente))
@Entity({ name: 'objetos', schema: process.env.DB_SCHEMA_ENTIDADES })
export class Objeto extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del campo',
  })
  id: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    nullable: false,
    comment: 'Nombre del objeto',
  })
  nombre: string

  @Column({
    name: 'json',
    type: 'jsonb',
    nullable: true,
    comment: 'contenido en JSON del objeto',
  })
  json: { [key: string]: any }

  @Column({
    name: 'descripcion',
    type: 'varchar',
    nullable: true,
    comment: 'Descripción del objeto',
  })
  descripcion: string

  @Column({
    name: 'tipo_componente',
    type: 'varchar',
    nullable: false,
    comment: 'Tipo de componente',
  })
  tipoComponente: string

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    nullable: true,
    comment: 'Clave foranea de la tabla entidad',
  })
  idEntidad: string

  @Column({
    name: 'grupos',
    type: 'text',
    array: true,
    comment: 'Grupos al que pertenece el objeto',
    nullable: true,
  })
  grupos: string[]

  @ManyToOne(() => Entidad, (entidad) => entidad.objetos, {
    nullable: true,
  })
  @JoinColumn({ name: 'id_entidad', referencedColumnName: 'id' })
  entidad: Entidad

  constructor(data?: Partial<Objeto>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || EstadoObjeto.ACTIVO
  }
}
