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
import { EstadoFormulario } from '../constants'
import { Entidad } from './entidad.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(EstadoFormulario))
@Entity({ name: 'formularios', schema: process.env.DB_SCHEMA_ENTIDADES })
export class Formulario extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    name: 'id',
    comment: 'Código único de formulario',
  })
  id: string

  @Column({
    name: 'hash',
    type: 'text',
    nullable: false,
    comment: 'Hash del archivo',
  })
  hash: string

  @Column({
    name: 'nombre_archivo',
    type: 'varchar',
    nullable: false,
    comment: 'Nombre del archivo',
    length: 250,
  })
  nombre: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    nullable: true,
    comment: 'Descripción del archivo',
    length: 2000,
  })
  descripcion: string

  @Column({
    name: 'codigo',
    length: 15,
    type: 'varchar',
    nullable: false,
    comment: 'Código único de formulario',
  })
  codigo: string

  @Column({
    name: 'version_mayor',
    type: 'int',
    nullable: true,
    comment: 'Versión mayor del formulario',
  })
  versionMayor: number

  @Column({
    name: 'version_menor',
    type: 'int',
    nullable: true,
    comment: 'Versión menor del formulario',
  })
  versionMenor: number

  @Column({
    name: 'codigo_formulario',
    length: 15,
    type: 'varchar',
    nullable: true,
    comment: 'Código de formulario',
  })
  codigoFormulario: string

  @Column({
    name: 'tipo',
    length: 15,
    type: 'varchar',
    nullable: false,
    comment: 'Tipo del formulario',
  })
  tipo: string

  @Column({
    name: 'servicios',
    type: 'simple-array',
    nullable: true,
    comment: 'Lista de servicios usados en el formulario',
  })
  servicios: string[]

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foranea de la tabla entidad',
  })
  idEntidad: string

  @Column({
    name: 'cite',
    length: 50,
    type: 'varchar',
    nullable: false,
    comment: 'CITE del formulario',
  })
  cite: string

  @Column({
    name: 'vigencia',
    type: 'jsonb',
    nullable: true,
    comment: 'Vigencia del certificado',
  })
  vigencia: any

  @Column({
    name: 'metadata',
    type: 'jsonb',
    nullable: true,
    comment: 'Metadata del formulario',
  })
  metadata: Record<string, any>

  @ManyToOne(() => Entidad, (entidad) => entidad.formularios, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_entidad', referencedColumnName: 'id' })
  entidad: Entidad

  constructor(data?: Partial<Formulario>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || EstadoFormulario.INACTIVO
  }
}
