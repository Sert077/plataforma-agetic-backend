import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { UtilService } from '@/common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'

import dotenv from 'dotenv'
import { TramiteAprobacionEstado } from '../constants'
import { TramiteArchivo } from './tramite-archivo.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(TramiteAprobacionEstado))
@Entity({
  name: 'tramites_aprobaciones',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class TramiteAprobacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la entidad',
  })
  id: string

  // Para aprobaciones - Ciudadanía
  @Column({
    name: 'uuidDocumento',
    type: 'uuid',
    nullable: true,
  })
  uuidDocumento: string

  // Generado desde Aprobaciones - Ciudadanía
  @Column({
    name: 'transaccion_id',
    nullable: true,
    type: 'varchar',
  })
  transaccionId: string

  // Generado desde Aprobaciones - Ciudadanía
  @Column({
    name: 'codigo_operacion',
    nullable: true,

    type: 'varchar',
  })
  codigoOperacion: string

  // Generado desde Aprobaciones - Ciudadanía
  @Column({ name: 'observacion', nullable: true, type: 'varchar' })
  observacion: string

  @Column({
    name: 'id_tramite_archivo',
    type: 'uuid',
    comment: 'Clave foránea de la tabla tramites_archivos',
    nullable: true,
  })
  idTramiteArchivo: string

  @ManyToOne(
    () => TramiteArchivo,
    (tramiteArchivo) => tramiteArchivo.tramiteAprobaciones,
    { nullable: false }
  )
  @JoinColumn({
    name: 'id_tramite_archivo',
    referencedColumnName: 'id',
  })
  tramiteArchivo: TramiteArchivo

  constructor(data?: Partial<TramiteAprobacion>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramiteAprobacionEstado.SOLICITADO
  }
}
