import dotenv from 'dotenv'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  BeforeInsert,
  ManyToOne,
  JoinColumn,
} from 'typeorm'
import { NotificacionEstado } from '../constants'
import { TramitePaso } from './tramite-paso.entity'

dotenv.config()
@Entity({ name: 'tramite_notificacion', schema: process.env.DB_SCHEMA_TRAMITE })
export class TramiteNotificacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de Notificación',
  })
  id: string

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: 'Datos de notificación',
  })
  notificacion: { [key: string]: any }

  @Column({
    type: 'varchar',
    nullable: true,
    comment: 'Url de redirección',
  })
  urlRedireccion: string

  @Column({
    name: 'tiempo_espera',
    type: 'int',
    comment: 'tiempo de espera en días',
  })
  tiempoEspera: number

  @Column({
    name: 'id_tramite_paso',
    type: 'uuid',
    nullable: false,
    comment: 'Identificador referencial del tramite paso',
  })
  idTramitePaso: string

  @ManyToOne(() => TramitePaso, (tramitePaso) => tramitePaso.notificacion, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_tramite_paso', referencedColumnName: 'id' })
  tramitePaso: TramitePaso

  constructor(data?: Partial<TramiteNotificacion>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || NotificacionEstado.ACTIVO
  }
}
