import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { UtilService } from '@/common/lib/util.service'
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
import { EstadoPpe, TramitePagoEstado } from '../constants'
import { TramitePaso } from './tramite-paso.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(TramitePagoEstado))
@Check(UtilService.buildCheck('estado_ppe', EstadoPpe))
@Entity({
  name: 'tramites_pagos',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class TramitePago extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código de orden PPE',
  })
  id: string

  @Column({
    length: 250,
    type: 'varchar',
    name: 'codigoTransaccion',
    comment: 'Código de la transacción generado por PPE',
  })
  codigoTransaccion: string

  @Column({
    length: 500,
    type: 'varchar',
    name: 'url',
    comment: 'La url de redirección a la PPE',
  })
  url: string

  @Column({
    type: 'varchar',
    name: 'estado_ppe',
    comment: 'Estado de la transacción en PPE',
  })
  estadoPpe: string

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: 'Cuerpo de la notificación PPE',
  })
  notificacion: { [key: string]: any }

  @Column({
    type: 'uuid',
    name: 'id_tramite_paso',
    comment: 'Clave foránea de tramite paso',
  })
  idTramitePaso: string

  @ManyToOne(() => TramitePaso, (tramitePaso) => tramitePaso.tramitePagos)
  @JoinColumn({
    name: 'id_tramite_paso',
    referencedColumnName: 'id',
  })
  tramitePaso: TramitePaso

  constructor(data?: Partial<TramitePago>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramitePagoEstado.ACTIVO
  }
}
