import dotenv from 'dotenv'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  ManyToOne,
  Check,
  BeforeInsert,
} from 'typeorm'
import { TramitePaso } from './tramite-paso.entity'
import { BitacoraEstado, ObservacionTramiteEstado } from '../constants'
import { UtilService } from '@/common/lib/util.service'
import { ObservacionDto } from '../dto/formularioDetalle.dto'

dotenv.config()

@Check(UtilService.buildStatusCheck(ObservacionTramiteEstado))
@Entity({
  name: 'tramite_observacion',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class TramiteObservacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la observación de trámite',
  })
  id: string

  @Column({
    name: 'id_tramite_paso',
    type: 'uuid',
    comment: 'Clave foránea del paso del trámite',
    nullable: true,
  })
  idTramitePaso: string

  @Column({
    name: 'observacion',
    type: 'jsonb',
    nullable: false,
    comment: 'Registra la observación del tramite',
    default: [],
  })
  observacion: ObservacionDto[]

  @Column({
    name: 'tipo',
    type: 'varchar',
    length: 50,
    nullable: false,
    comment: 'Tipo de la observación',
  })
  tipo: string

  @ManyToOne(() => TramitePaso, (tramitePaso) => tramitePaso.bitacoraTramite, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_tramite_paso',
    referencedColumnName: 'id',
  })
  tramitePaso: TramitePaso

  constructor(data?: Partial<TramiteObservacion>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || BitacoraEstado.ACTIVO
  }
}
