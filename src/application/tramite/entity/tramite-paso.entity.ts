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
import { TramitePasoEstado } from '../constants'
import { TramiteCertificacion } from './tramite-certificacion.entity'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { Grupo } from '@/core/usuario/entity/grupo.entity'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { StatusBandejaTramitePaso } from '@/common/constants'
import { TramiteArchivo } from './tramite-archivo.entity'
import { IOP } from '@/core/external-services/iop/iop.entity'
import { TramitePago } from './tramite-pago.entity'
import { BitacoraTramite } from './bitacora-tramite.entity'
import { TramiteProducto } from './tramite-producto.entity'
import { TramiteObservacion } from './tramite-observacion.entity'
import { TramitePasoOperador } from './tramite-paso-operador.entity'
import { TramiteNotificacion } from './tramite-notificacion.entity'

dotenv.config()
@Check(UtilService.buildStatusCheck(TramitePasoEstado))
@Entity({
  name: 'tramite_pasos',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class TramitePaso extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del trámites pasos',
  })
  id: string

  @Column({
    name: 'id_nodo',
    type: 'uuid',
    comment: 'Clave foránea de nodo',
    nullable: true,
  })
  idNodo: string

  @Column({
    name: 'id_tramite_certificacion',
    type: 'uuid',
    comment: 'Clave foránea de trámite certificación',
    nullable: true,
  })
  idTramiteCertificacion: string

  @ManyToOne(
    () => TramiteCertificacion,
    (tramiteCertificacion) => tramiteCertificacion.tramitePasos,
    {
      nullable: true,
    }
  )
  @JoinColumn({
    name: 'id_tramite_certificacion',
    referencedColumnName: 'id',
  })
  tramiteCertificacion: TramiteCertificacion

  @ManyToOne(() => Nodo, (nodo) => nodo.tramitePasos, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_nodo',
    referencedColumnName: 'id',
  })
  nodo: Nodo

  @Column({
    name: 'accion',
    type: 'varchar',
    comment: 'Acción del evento',
    nullable: true,
  })
  accion: string

  @Column({
    name: 'estado_bandeja',
    type: 'varchar',
    comment:
      'Estado del paso para listar por bandejas este estado no sera visible',
    nullable: true,
  })
  estadoBandeja: StatusBandejaTramitePaso

  @Column({
    name: 'observacion',
    type: 'text',
    comment: 'Observación del evento',
    nullable: true,
  })
  observacion: string

  @Column({
    name: 'es_reintento',
    type: 'text',
    comment: 'bandera para identificar los pasos que se crearon por reintento',
    nullable: true,
  })
  esReintento: boolean

  @Column({
    name: 'id_grupo',
    type: 'uuid',
    comment: 'Clave foránea de grupo',
    nullable: true,
  })
  idGrupo: string

  @Column({
    name: 'id_usuario_rol',
    type: 'uuid',
    comment: 'Clave foránea de la tabla usuario rol',
    nullable: true,
  })
  idUsuarioRol: string | null

  @Column({
    name: 'estado_editable',
    type: 'varchar',
    comment: 'estado intermedio del nodo, este sea visible',
    nullable: true,
  })
  estadoEditable: string

  @Column({
    name: 'estado_custom',
    type: 'varchar',
    comment: 'estados del nodo configurados por el usuario',
    nullable: true,
  })
  estadoCustom: string

  @Column({
    name: 'cite',
    type: 'varchar',
    comment: 'cite del formulario o certificado',
    nullable: true,
  })
  cite: string

  @Column({
    name: 'id_paso_pisado',
    type: 'uuid',
    comment: 'id del tramite paso pisado cuando vuelve al mismo paso',
    nullable: true,
  })
  idPasoPisado: string

  @Column({
    name: 'fecha_inicio_atencion',
    type: 'timestamp without time zone',
    nullable: true,
    comment: 'Fecha de inicio de atención del paso',
  })
  fechaInicioAtencion?: Date | null

  @Column({
    name: 'fecha_conclusion_atencion',
    type: 'timestamp without time zone',
    nullable: true,
    comment: 'Fecha de conclusion de atención del paso',
  })
  fechaConclusionAtencion?: Date | null

  @Column({
    name: 'metadata',
    type: 'jsonb',
    nullable: true,
    comment: 'Metadata del paso',
  })
  metadata: Record<string, any>

  @ManyToOne(() => Grupo, (grupo) => grupo.tramitePaso, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_grupo',
    referencedColumnName: 'id',
  })
  grupo: Grupo

  @ManyToOne(() => UsuarioRol, (usuarioRol) => usuarioRol.tramitePaso, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_usuario_rol',
    referencedColumnName: 'id',
  })
  usuarioRol: UsuarioRol

  @OneToMany(
    () => TramiteArchivo,
    (tramiteArchivo) => tramiteArchivo.tramitePaso
  )
  tramiteArchivos: TramiteArchivo[]

  @OneToMany(() => IOP, (iop) => iop.tramitePaso)
  iop: IOP[]

  @OneToMany(() => TramitePago, (tramitePago) => tramitePago.tramitePaso)
  tramitePagos: TramitePago[]

  @OneToMany(
    () => TramiteProducto,
    (tramiteProducto) => tramiteProducto.tramitePaso
  )
  tramiteProductos: TramiteProducto[]

  @OneToMany(
    () => TramiteNotificacion,
    (notificacion) => notificacion.tramitePaso
  )
  notificacion: TramiteNotificacion

  @OneToMany(
    () => BitacoraTramite,
    (bitacoraTramite) => bitacoraTramite.tramitePaso
  )
  bitacoraTramite: BitacoraTramite[]

  @OneToMany(
    () => TramiteObservacion,
    (tramiteObservacion) => tramiteObservacion.tramitePaso
  )
  tramiteObservacion: TramiteObservacion[]

  @OneToMany(
    () => TramitePasoOperador,
    (tramitePasoOperador) => tramitePasoOperador.tramitePaso
  )
  tramitePasoOperador: TramitePasoOperador[]

  constructor(data?: Partial<TramitePaso>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramitePasoEstado.ACTIVO
  }
}
