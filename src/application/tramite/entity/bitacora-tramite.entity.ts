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
import { BitacoraEstado } from '../constants'
import { UtilService } from '@/common/lib/util.service'

dotenv.config()

@Check(UtilService.buildStatusCheck(BitacoraEstado))
@Entity({
  name: 'bitacora_tramite',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class BitacoraTramite extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la bitácora tramite',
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
    name: 'estado_paso',
    length: 255,
    type: 'varchar',
    nullable: false,
    comment:
      'Registra los estados por los que paso el cada nodo por el tramite',
  })
  estadoPaso: string

  @ManyToOne(() => TramitePaso, (tramitePaso) => tramitePaso.bitacoraTramite, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_tramite_paso',
    referencedColumnName: 'id',
  })
  tramitePaso: TramitePaso

  constructor(data?: Partial<BitacoraTramite>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || BitacoraEstado.ACTIVO
  }
}
