import { Entidad } from '@/application/entidad/entity/entidad.entity'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import dotenv from 'dotenv'
import {
  BeforeInsert,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { TramiteEntidadEstado } from '../constants'
import { TramiteCertificacion } from './tramite-certificacion.entity'

dotenv.config()
@Entity({ name: 'tramite_entidades', schema: process.env.DB_SCHEMA_TRAMITE })
export class TramiteEntidad extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único',
  })
  id: string

  @Column({
    name: 'id_tramite_certificacion',
    type: 'uuid',
    nullable: false,
    comment: 'Identificador referencial del trámite certificación',
  })
  idTramiteCertificacion: string

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    nullable: false,
    comment: 'Identificador referencial de la entidad',
  })
  idEntidad: string

  @ManyToOne(
    () => TramiteCertificacion,
    (tramiteCertificacion) => tramiteCertificacion.tramiteEntidades,
    {
      nullable: false,
    }
  )
  @JoinColumn({ name: 'id_tramite_certificacion', referencedColumnName: 'id' })
  tramiteCertificacion: TramiteCertificacion

  @ManyToOne(() => Entidad, (entidad) => entidad.tramiteEntidades, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_entidad', referencedColumnName: 'id' })
  entidad: Entidad

  constructor(data?: Partial<TramiteEntidad>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramiteEntidadEstado.ACTIVO
  }
}
