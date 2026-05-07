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
import { IOPEstado } from './constants'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'

dotenv.config()
@Check(UtilService.buildStatusCheck(IOPEstado))
@Entity({ name: 'iop', schema: process.env.DB_SCHEMA })
export class IOP extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de IOP',
  })
  id: string

  @Column({
    type: 'text',
    nullable: false,
    comment: 'Nombre del servicio',
  })
  servicio: string

  @Column({
    type: 'text',
    nullable: false,
    comment: 'Url del servicio',
  })
  endpoint: string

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
    type: 'jsonb',
    nullable: true,
    comment: 'Datos extras de la consulta',
  })
  metadata: { [key: string]: any }

  @Column({
    name: 'id_tramite_paso',
    type: 'uuid',
    comment: 'Clave foranea de tramite paso',
    nullable: true,
  })
  idTramitePaso: string

  @ManyToOne(() => TramitePaso, (tramitePaso) => tramitePaso.iop, {
    nullable: true,
  })
  @JoinColumn({
    name: 'id_tramite_paso',
    referencedColumnName: 'id',
  })
  tramitePaso: TramitePaso

  constructor(data?: Partial<IOP>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || IOPEstado.ACTIVO
  }
}
