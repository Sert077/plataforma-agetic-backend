import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { UtilService } from '@/common/lib/util.service'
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
import { Grupo } from '../../../core/usuario/entity/grupo.entity'
import { AsignacionPermisoEstado } from '../constant'
import { Nodo } from './nodo.entity'
import { UsuarioAsignado } from './usuario-asignado.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(AsignacionPermisoEstado))
@Entity({ name: 'asignaciones_permisos', schema: process.env.DB_SCHEMA_MOTOR })
export class AsignacionPermiso extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del permiso',
  })
  id: string

  @Column({
    name: 'tipo',
    type: 'varchar',
    default: 'TODOS',
    comment:
      'Indica el tipo de asignación que se realizara TODOS | ALEATORIO | USUARIO_ESPECIFICO',
  })
  tipo: string

  @Column({
    name: 'permisos',
    type: 'jsonb',
    comment: 'lista de permisos asignados',
    nullable: true,
  })
  permisos: { [key: string]: any }

  @Column({
    name: 'id_grupo',
    type: 'uuid',
    comment: 'clave foránea que referencia la tabla grupo',
  })
  idGrupo: string

  @Column({
    name: 'id_nodo',
    type: 'uuid',
    nullable: false,
    comment: 'clave foránea que referencia la tabla nodo',
  })
  idNodo: string

  @ManyToOne(() => Grupo, (grupo) => grupo.asignacionesPermisos, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_grupo',
    referencedColumnName: 'id',
  })
  grupo: Grupo

  @ManyToOne(() => Nodo, (nodo) => nodo.asignacionesPermisos, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_nodo',
    referencedColumnName: 'id',
  })
  nodo: Nodo

  @OneToMany(
    () => UsuarioAsignado,
    (usuarioAsignado) => usuarioAsignado.asignacionPermiso
  )
  usuariosAsignados: UsuarioAsignado[]

  constructor(data?: Partial<AsignacionPermiso>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || AsignacionPermisoEstado.ACTIV0
  }
}
