import dotenv from 'dotenv'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { Entity, PrimaryGeneratedColumn, Column, BeforeInsert } from 'typeorm'
import { DecisionEstado } from '../constants'

export enum TipoEvaluacion {
  DATOS_SALIDA = 'DATOS_SALIDA',
  COMPUERTA = 'COMPUERTA',
  NOTIFICACION = 'NOTIFICACION',
  DERIVACION = 'DERIVACION',
}

dotenv.config()
@Entity({ name: 'decision', schema: process.env.DB_SCHEMA })
export class Decision extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de Decision',
  })
  id: string

  @Column({
    type: 'jsonb',
    nullable: false,
    comment: 'Datos de consulta',
  })
  entrada: { [key: string]: any }

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: 'Datos de respuesta',
  })
  respuesta: { [key: string]: any }

  @Column({
    type: 'enum',
    enum: TipoEvaluacion,
    nullable: false,
    comment: 'Tipo de evaluación',
  })
  tipo: TipoEvaluacion

  @Column({
    name: 'id_tramite_paso',
    type: 'uuid',
    nullable: false,
    comment: 'Identificador referencial del tramite paso',
  })
  idTramitePaso: string

  constructor(data?: Partial<Decision>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || DecisionEstado.ACTIVO
  }
}
