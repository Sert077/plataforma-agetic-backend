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

import { UtilService } from '@/common/lib/util.service'
import { ArchivoEstado } from '../constants'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { Entidad } from './entidad.entity'
dotenv.config()

@Check(UtilService.buildStatusCheck(ArchivoEstado))
@Entity({ name: 'archivos', schema: process.env.DB_SCHEMA_ENTIDADES })
export class Archivo extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Identificador único del archivo',
  })
  id: string

  @Column({
    type: 'text',
    nullable: false,
    comment: 'nombre',
  })
  nombre: string

  @Column({
    type: 'varchar',
    nullable: false,
    comment: 'Tipo de archivo',
  })
  tipo: string // LOGO - MARCA - FORMULARIO

  @Column({
    type: 'varchar',
    nullable: false,
    comment: 'Mimetype de archivo',
  })
  mimetype: string

  @Column({
    type: 'boolean',
    nullable: false,
    comment: 'True si el archivo es temporal',
    default: false,
  })
  temporal: boolean

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla de entidades',
  })
  idEntidad: string

  @ManyToOne(() => Entidad, (entidad) => entidad.archivos)
  @JoinColumn({ name: 'id_entidad', referencedColumnName: 'id' })
  entidad: Entidad

  constructor(data?: Partial<Archivo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || ArchivoEstado.ACTIVO
  }
}
