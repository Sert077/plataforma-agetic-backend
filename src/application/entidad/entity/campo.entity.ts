import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { UtilService } from '@/common/lib/util.service'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { EstadoCampo } from '../constants'

dotenv.config()

@Check(UtilService.buildStatusCheck(EstadoCampo))
@Entity({ name: 'campos', schema: process.env.DB_SCHEMA_ENTIDADES })
export class Campo extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del campo',
  })
  id: string

  @Column({
    name: 'icono',
    type: 'varchar',
    nullable: false,
    comment: 'Icono del campo',
  })
  icono: string

  @Column({
    name: 'tipo',
    type: 'varchar',
    nullable: false,
    comment: 'Tipo del campo',
  })
  tipo: string

  @Column({
    name: 'titulo',
    type: 'varchar',
    nullable: false,
    comment: 'Título del campo',
  })
  titulo: string

  @Column({
    name: 'categoria',
    type: 'varchar',
    nullable: false,
    comment: 'Subtipo del campo',
  })
  categoria: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    nullable: false,
    comment: 'Descripción del campo',
  })
  descripcion: string

  @Column({
    name: 'datos',
    type: 'jsonb',
    comment: 'Datos del campo',
    nullable: false,
  })
  datos: { [key: string]: any }

  @Column({
    name: 'grupos',
    type: 'text',
    array: true,
    comment: 'Grupos al que pertenece el campo',
    nullable: false,
  })
  grupos: string[]

  constructor(data?: Partial<Campo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || EstadoCampo.ACTIVO
  }
}
