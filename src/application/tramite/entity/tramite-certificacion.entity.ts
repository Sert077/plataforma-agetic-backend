import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'

import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import {
  CaminoTramiteCertificacion,
  TramiteCertificacionEstado,
} from '../constants'
import { TramitePaso } from './tramite-paso.entity'
import { Tramite } from './tramite.entity'
import { Flujo } from '@/application/flujo/entity/flujo.entity'
import { Usuario } from '@/core/usuario/entity/usuario.entity'
import { TramiteArchivo } from './tramite-archivo.entity'
import { Entidad } from '@/application/entidad/entity/entidad.entity'
import { PreconditionFailedException } from '@nestjs/common'
import { TextService } from '@/common/lib/text.service'
import { LoggerService } from '@/core/logger'
import { TramiteEntidad } from './tramite-entidad.entity'
import { Cierre } from '@/application/entidad/entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(TramiteCertificacionEstado))
@Entity({
  name: 'tramite_certificaciones',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class TramiteCertificacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del trámite certificación',
  })
  id: string

  @Column({
    name: 'numero',
    type: 'bigint',
    comment: 'numero de tramite auto incrementable y único',
    default: 0,
  })
  numero: number

  @Column({
    name: 'codigo',
    type: 'varchar',
    comment:
      'Código del tramite certificación estructura SiglaEntidadPadre/alfanumeroAleatoriode6digitos',
    length: 100,
  })
  codigo: string

  @Column({
    name: 'tipo',
    type: 'varchar',
    comment: 'Tipo de trámite certificación',
    nullable: true,
  })
  tipo: string

  @Column({
    name: 'id_tramite',
    type: 'uuid',
    comment: 'Clave foránea del trámite',
    nullable: true,
  })
  idTramite: string

  @Column({
    name: 'id_flujo',
    type: 'uuid',
    comment: 'Clave foránea del flujo',
    nullable: true,
  })
  idFlujo: string

  @Column({
    name: 'id_usuario_solicitante',
    type: 'uuid',
    comment: 'id de usuario que solicitara el tramite',
  })
  idUsuarioSolicitante: string

  @Column({
    name: 'id_usuario_rechazo',
    type: 'uuid',
    comment: 'id de usuario que rechazó el trámite',
    nullable: true,
  })
  idUsuarioRechazo: string

  @Column({
    name: 'id_tramite_paso_actual',
    type: 'uuid',
    comment: 'el id del paso actual del tramite que realiza el ciudadano',
    nullable: true,
  })
  idTramitePasoActual: string

  @Column({
    name: 'id_entidad_actual',
    type: 'uuid',
    comment: 'id de la entidad actual donde se encuentra el trámite',
    nullable: false,
  })
  idEntidadActual: string

  @Column({
    name: 'fecha_conclusion',
    type: 'timestamp without time zone',
    nullable: true,
    comment: 'Fecha de conclusión del trámite',
  })
  fechaConclusion?: Date | null

  @Column({
    type: 'varchar',
    comment: 'Tipo de camino por el cual esta ejecutándose el nodo',
    nullable: true,
    default: CaminoTramiteCertificacion.NORMAL,
  })
  camino: string

  @Column({
    name: 'id_tramite_rectificacion',
    type: 'uuid',
    comment: 'Id del trámite rectificación',
    nullable: true,
  })
  idTramiteRectificacion?: string

  @OneToMany(
    () => TramitePaso,
    (tramitePaso) => tramitePaso.tramiteCertificacion
  )
  tramitePasos: TramitePaso[]

  @ManyToOne(() => Tramite, (tramite) => tramite.tramiteCertificaciones, {
    nullable: true,
  })
  @JoinColumn({
    name: 'id_tramite',
    referencedColumnName: 'id',
  })
  tramite: Tramite

  @ManyToOne(() => Usuario, (usuario) => usuario.tramiteCertificacion, {
    nullable: true,
  })
  @JoinColumn({
    name: 'id_usuario_solicitante',
    referencedColumnName: 'id',
  })
  usuario: Usuario

  @ManyToOne(() => Flujo, (flujo) => flujo.tramiteCertificaciones, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_flujo',
    referencedColumnName: 'id',
  })
  flujo: Flujo

  @OneToOne(() => TramitePaso, {
    nullable: true,
  })
  @JoinColumn({
    name: 'id_tramite_paso_actual',
    referencedColumnName: 'id',
  })
  tramitePasoActual: TramitePaso

  @ManyToOne(() => Entidad, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_entidad_actual',
    referencedColumnName: 'id',
  })
  entidadActual: Entidad

  @OneToMany(
    () => TramiteArchivo,
    (tramiteArchivo) => tramiteArchivo.tramiteCertificacion
  )
  tramiteArchivos: TramiteArchivo[]

  @OneToMany(
    () => TramiteEntidad,
    (tramiteEntidad) => tramiteEntidad.tramiteCertificacion
  )
  tramiteEntidades: TramiteEntidad[]

  @ManyToOne(() => TramiteCertificacion, (tramite) => tramite.rectificaciones, {
    nullable: true,
  })
  @JoinColumn({ name: 'id_tramite_rectificacion' })
  tramiteRectificacion?: TramiteCertificacion

  @OneToMany(
    () => TramiteCertificacion,
    (tramite) => tramite.tramiteRectificacion
  )
  rectificaciones?: TramiteCertificacion[]

  constructor(data?: Partial<TramiteCertificacion>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramiteCertificacionEstado.ACTIVO
  }

  @BeforeInsert()
  async incrementAutoIncrementColumn() {
    const lastProduct = await TramiteCertificacion.find({
      order: { numero: 'DESC' },
      take: 3,
    })

    this.numero = lastProduct.length > 0 ? Number(lastProduct[0].numero) + 1 : 1
  }

  @BeforeInsert()
  async GeneraCodigoTramiteCertificacion() {
    const logger = LoggerService.getInstance()
    logger.info(
      '-----------------------Generando código del tramite certificación--------------------------'
    )
    const tramite = await Tramite.findOneBy({ id: this.idTramite })
    if (!tramite) {
      throw new PreconditionFailedException(
        'no se pudo encontrar el trámite al momento de crear el trámite certificación'
      )
    }
    const cierreEntidad = await Cierre.findOneBy({
      idDescendiente: tramite.idEntidad,
    })
    if (!cierreEntidad) {
      throw new PreconditionFailedException(
        'No se pudo encontrar el cierre de la entidad'
      )
    }
    const EntidadPadre = await Entidad.findOneBy({ id: cierreEntidad?.idRaiz })
    if (!EntidadPadre) {
      throw new PreconditionFailedException(
        'No se pudo encontrar la entidad padre'
      )
    }

    let check = true
    while (check) {
      const codigo = `${EntidadPadre.sigla}/${TextService.generateShortRandomText(6)}`
      const tramiteCertificacionConElCodigo =
        await TramiteCertificacion.findOneBy({
          codigo: codigo,
        })
      if (!tramiteCertificacionConElCodigo) {
        this.codigo = codigo
        check = false
        break
      }
    }
  }
}
