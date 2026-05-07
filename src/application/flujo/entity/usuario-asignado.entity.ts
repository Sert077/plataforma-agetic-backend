import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { Usuario } from '@/core/usuario/entity/usuario.entity'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { AsignacionPermiso } from './asignacion-permiso.entity'
import { UtilService } from '@/common/lib/util.service'
import { UsuarioAsignadoEstado } from '../constant'

@Check(UtilService.buildStatusCheck(UsuarioAsignadoEstado))
@Entity({ name: 'usuarios_asignados', schema: process.env.DB_SCHEMA_MOTOR })
export class UsuarioAsignado extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del permiso',
  })
  id: string

  @Column({
    name: 'orden',
    type: 'bigint',
    comment: 'Registro de asignación de usuarios',
  })
  orden: number

  @Column({
    name: 'id_usuario',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla usuarios',
  })
  idUsuario: string

  @Column({
    name: 'id_asignacion_permiso',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla asignación permiso',
  })
  idAsignacionPermiso: string

  @ManyToOne(() => Usuario, (usuario) => usuario.usuariosAsignados, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_usuario',
    referencedColumnName: 'id',
  })
  usuario: Usuario

  @ManyToOne(
    () => AsignacionPermiso,
    (asignacionPermiso) => asignacionPermiso.usuariosAsignados,
    {
      nullable: false,
    }
  )
  @JoinColumn({
    name: 'id_asignacion_permiso',
    referencedColumnName: 'id',
  })
  asignacionPermiso: AsignacionPermiso

  constructor(data?: Partial<UsuarioAsignado>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || UsuarioAsignadoEstado.ACTIV0
  }
}
