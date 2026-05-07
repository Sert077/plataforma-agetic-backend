import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { UtilService } from '@/common/lib/util.service'
import { TramitePasoOperadorEstado } from '../constants'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { TramitePaso } from './tramite-paso.entity'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'

@Check(UtilService.buildStatusCheck(TramitePasoOperadorEstado))
@Entity({
  name: 'tramite-pasos-operadores',
  schema: process.env.DB_SCHEMA_TRAMITE,
})
export class TramitePasoOperador extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del producto',
  })
  id: string

  @Column({
    name: 'id_tramite_paso',
    type: 'uuid',
    comment: 'Llave foránea a la tabla TramitePaso',
    nullable: false,
  })
  idTramitePaso: string

  @Column({
    name: 'id_usuario_rol',
    type: 'uuid',
    comment: 'El usuario asignado al tramite (debe ser OPERADOR)',
    nullable: false,
  })
  idUsuarioRol: string

  @Column({
    name: 'observacion',
    type: 'varchar',
    comment: 'Campo para las observaciones',
    nullable: true,
    length: 1000,
  })
  observacion: string

  @ManyToOne(
    () => TramitePaso,
    (tramitePaso) => tramitePaso.tramitePasoOperador,
    {
      nullable: false,
    }
  )
  @JoinColumn({
    name: 'id_tramite_paso',
    referencedColumnName: 'id',
  })
  tramitePaso: TramitePaso

  @ManyToOne(() => UsuarioRol, (usuarioRol) => usuarioRol.tramitePasoOperador, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_usuario_rol',
    referencedColumnName: 'id',
  })
  usuarioRol: UsuarioRol

  constructor(data?: Partial<TramitePasoOperador>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TramitePasoOperadorEstado.ACTIVO
  }
}
