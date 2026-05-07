import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { UtilService } from '@/common/lib/util.service'
import { GrupoEstado } from '../../../application/flujo/constant'
import { AsignacionPermiso } from '../../../application/flujo/entity/asignacion-permiso.entity'
import { GrupoUsuario } from './grupo-usuario.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(GrupoEstado))
@Entity({ name: 'grupos', schema: process.env.DB_SCHEMA_USUARIOS })
export class Grupo extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del grupo',
  })
  id: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    comment: 'Nombre del grupo',
    nullable: false,
    length: 255,
  })
  nombre: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    comment: 'Descripción del grupo',
    nullable: true,
    length: 1000,
  })
  descripcion: string

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    comment: 'Referencia a la entidad que pertenece este grupo',
    nullable: false,
  })
  idEntidad: string

  @Column({
    name: 'es_solicitante',
    type: 'boolean',
    comment:
      'bandera para definir el grupo solicitante por defecto en una unidad',
    nullable: true,
  })
  esSolicitante: boolean

  @OneToMany(
    () => AsignacionPermiso,
    (asignacionPermiso) => asignacionPermiso.grupo
  )
  asignacionesPermisos: AsignacionPermiso[]

  @OneToMany(() => GrupoUsuario, (grupoUsuario) => grupoUsuario.grupo)
  grupoUsuario: GrupoUsuario[]

  @OneToMany(() => TramitePaso, (tramitePaso) => tramitePaso.grupo)
  tramitePaso: TramitePaso[]

  constructor(data?: Partial<Grupo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || GrupoEstado.INACTIVO
  }
}
