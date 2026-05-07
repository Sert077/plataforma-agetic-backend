import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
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
import dotenv from 'dotenv'
import { FlujoEstado, FlujoTipo } from '../constant'
import { UtilService } from '@/common/lib/util.service'
import { Nodo } from './nodo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { Tramite } from '@/application/tramite/entity/tramite.entity'
dotenv.config()

@Check(UtilService.buildStatusCheck(FlujoEstado))
@Check(UtilService.buildCheck('tipo', FlujoTipo))
@Entity({ name: 'flujos', schema: process.env.DB_SCHEMA_MOTOR })
export class Flujo extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Identificador único de flujo',
  })
  id: string

  @Column({
    length: 255,
    type: 'varchar',
    nullable: false,
    comment: 'Nombre del flujo',
  })
  nombre: string

  @Column({
    length: 1000,
    type: 'varchar',
    nullable: true,
    comment: 'Descripción del flujo',
  })
  descripcion: string

  @Column({
    name: 'id_tramite',
    type: 'uuid',
    comment: 'Clave foránea del trámite',
    nullable: false,
  })
  idTramite: string

  @Column({
    name: 'version_entera',
    type: 'integer',
    nullable: true,
    comment: 'La parte entera de la versión del flujo',
  })
  versionEntera: number

  @Column({
    name: 'version_decimal',
    type: 'integer',
    nullable: true,
    comment: 'La parte decimal de la versión del flujo',
  })
  versionDecimal: number

  @Column({
    type: 'varchar',
    nullable: false,
    comment: 'Tipo del flujo',
  })
  tipo: string

  @Column({
    name: 'rectificacion',
    type: 'boolean',
    default: false,
    comment: 'Indica si el flujo es rectificación del trámite',
  })
  rectificacion: boolean

  @OneToMany(() => Nodo, (nodo) => nodo.flujo)
  nodos: Nodo[]

  @OneToMany(
    () => TramiteCertificacion,
    (tramiteCertificacion) => tramiteCertificacion.flujo
  )
  tramiteCertificaciones: TramiteCertificacion[]

  @ManyToOne(() => Tramite, (tramite) => tramite.flujos, { nullable: false })
  @JoinColumn({ name: 'id_tramite', referencedColumnName: 'id' })
  tramite: Tramite

  constructor(data?: Partial<Flujo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || FlujoEstado.INACTIVO
  }

  @BeforeInsert()
  insertarTipop() {
    this.tipo = this.tipo || FlujoTipo.DIGITAL
  }
}
