import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'

import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { TipoTramiteArchivoEnum, TramiteArchivoEstado } from '../constants'
import { TramitePaso } from './tramite-paso.entity'
import { TramiteCertificacion } from './tramite-certificacion.entity'
import { Entidad } from '@/application/entidad/entity/entidad.entity'
import { TramiteAprobacion } from './tramite-aprobacion.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(TramiteArchivoEstado))
@Entity({
  name: 'tramite_archivos',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class TramiteArchivo extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la entidad',
  })
  id: string

  @Column({
    name: 'hash',
    type: 'text',
    nullable: true,
    comment: 'Hash del archivo',
  })
  hash?: string

  @Column({
    name: 'tipo',
    type: 'enum',
    enum: TipoTramiteArchivoEnum,
    nullable: true,
    comment: 'Tipo del archivo del trámite',
  })
  tipo: string

  @Column({
    name: 'nombre',
    type: 'text',
    nullable: true,
    comment: 'nombre Del Archivo',
  })
  nombre: string

  @Column({
    name: 'clave',
    type: 'text',
    nullable: true,
    comment: 'uuid Del Archivo generado por front',
  })
  clave: string

  @Column({
    type: 'boolean',
    nullable: false,
    comment: 'Atributo que indica si el documento ha sido firmado',
    default: false,
  })
  firmado: boolean

  @Column({
    type: 'boolean',
    nullable: false,
    comment: 'Atributo que indica si el documento ha sido aprobado',
    default: false,
  })
  aprobado: boolean

  @Column({
    name: 'metadata',
    type: 'jsonb',
    nullable: true,
    comment: 'Metadata del archivo',
  })
  metadata: Record<string, any>

  @Column({
    name: 'id_tramite_paso',
    type: 'uuid',
    comment: 'Clave foránea del paso del trámite',
    nullable: true,
  })
  idTramitePaso: string

  @Column({
    name: 'id_tramite_certificacion',
    type: 'uuid',
    comment: 'Clave foránea del tramite de certificación',
    nullable: true,
  })
  idTramiteCertificacion: string

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    comment: 'Clave foránea de la entidad', // Atributo que indica el idEntidadRaiz del tramite
    nullable: true,
  })
  idEntidad: string

  @ManyToOne(() => TramitePaso, (tramitePaso) => tramitePaso.tramiteArchivos, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_tramite_paso',
    referencedColumnName: 'id',
  })
  tramitePaso: TramitePaso

  @ManyToOne(
    () => TramiteCertificacion,
    (tramiteCertificacion) => tramiteCertificacion.tramiteArchivos,
    {
      nullable: false,
    }
  )
  @JoinColumn({
    name: 'id_tramite_certificacion',
    referencedColumnName: 'id',
  })
  tramiteCertificacion: TramiteCertificacion

  @ManyToOne(() => Entidad, (entidad) => entidad.tramiteArchivos, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_entidad',
    referencedColumnName: 'id',
  })
  entidad: Entidad

  @OneToMany(
    () => TramiteAprobacion,
    (tramiteAprobacion) => tramiteAprobacion.tramiteArchivo
  )
  tramiteAprobaciones: TramiteAprobacion[]

  constructor(data?: Partial<TramiteArchivo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramiteArchivoEstado.ACTIVO
  }
}
