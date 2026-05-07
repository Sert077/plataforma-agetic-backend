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
import { Entidad } from '@/application/entidad/entity/entidad.entity'
import { UtilService } from '../../../common/lib/util.service'
import { TramiteEstado } from '../constants'
import { CatalogoTramite } from './catalogo-tramite.entity'
import { TramiteCertificacion } from './tramite-certificacion.entity'
import { Flujo } from '@/application/flujo/entity/flujo.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(TramiteEstado))
@Entity({
  name: 'tramites',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class Tramite extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la entidad',
  })
  id: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    comment: 'Nombre del trámite',
    nullable: false,
    length: 1000,
  })
  nombre: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    comment: 'Descripción del trámite',
    nullable: true,
    length: 2000,
  })
  descripcion: string

  @Column({
    name: 'sigla',
    type: 'varchar',
    length: 250,
    comment: 'Sigla del trámite',
    nullable: true,
  })
  sigla: string

  @Column({
    name: 'es_homologado',
    type: 'bool',
    comment: 'Si es un tramite homologado es true',
    default: false,
    nullable: true,
  })
  esHomologado: boolean

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    comment: 'Id de la entidad',
    nullable: false,
  })
  idEntidad: string

  @Column({
    name: 'id_catalogo_tramite',
    type: 'uuid',
    comment: 'Clave foránea del catalogo de trámites',
    nullable: true,
  })
  idCatalogoTramite: string

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: 'Metadata de trámite',
  })
  metadata: { [key: string]: any }

  @OneToMany(() => Flujo, (flujo) => flujo.tramite)
  flujos: Flujo[]

  @OneToMany(
    () => TramiteCertificacion,
    (tramiteCertificacion) => tramiteCertificacion.tramite
  )
  tramiteCertificaciones: TramiteCertificacion[]

  @ManyToOne(
    () => CatalogoTramite,
    (catalogoTramite) => catalogoTramite.tramite,
    {
      nullable: true,
    }
  )
  @JoinColumn({
    name: 'id_catalogo_tramite',
    referencedColumnName: 'id',
  })
  catalogoTramite: CatalogoTramite

  @ManyToOne(() => Entidad, (entidad) => entidad.tramites, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_entidad',
    referencedColumnName: 'id',
  })
  entidad: Entidad

  constructor(data?: Partial<Tramite>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramiteEstado.INACTIVO
  }
}
