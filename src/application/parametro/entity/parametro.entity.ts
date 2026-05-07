import { UtilService } from '@/common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { ParametroEstado } from '../constant'

dotenv.config()

@Check(UtilService.buildStatusCheck(ParametroEstado))
@Entity({ name: 'parametros', schema: process.env.DB_SCHEMA_PARAMETRICAS })
export class Parametro extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del parámetro',
  })
  id: string

  @Column({
    length: 15,
    type: 'varchar',
    unique: true,
    comment: 'Código de parámetro',
  })
  codigo: string

  @Column({ length: 100, type: 'varchar', comment: 'Nombre de parámetro' })
  nombre: string

  @Column({ length: 15, type: 'varchar', comment: 'Grupo de parámetro' })
  grupo: string

  @Column({ length: 255, type: 'varchar', comment: 'Descripción de parámetro' })
  descripcion: string

  @Column({
    name: 'extra_data',
    type: 'jsonb',
    nullable: true,
    comment: 'Datos extras de la paramétrica',
  })
  extraData: { [key: string]: any }

  constructor(data?: Partial<Parametro>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || ParametroEstado.ACTIVO
  }
}
