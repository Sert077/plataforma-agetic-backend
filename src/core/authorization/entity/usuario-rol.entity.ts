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
import { Rol } from './rol.entity'
import { UsuarioRolEstado } from '../constant/index'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { UtilService } from '@/common/lib/util.service'
import { Usuario } from '@/core/usuario/entity/usuario.entity'
import { Entidad } from '@/application/entidad/entity/entidad.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { TramitePasoOperador } from '@/application/tramite/entity/tramite-paso-operador.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(UsuarioRolEstado))
@Entity({ name: 'usuarios_roles', schema: process.env.DB_SCHEMA_USUARIOS })
export class UsuarioRol extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único del usuario-rol',
  })
  id: string

  @Column({
    name: 'id_rol',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla de roles',
  })
  idRol: string

  @Column({
    name: 'id_usuario',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla usuarios',
  })
  idUsuario: string

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    nullable: true,
    comment: 'Id referencial de la tabla entidad',
  })
  idEntidad?: string

  @ManyToOne(() => Rol, (rol) => rol.usuarioRol)
  @JoinColumn({ name: 'id_rol', referencedColumnName: 'id' })
  rol: Rol

  @ManyToOne(() => Usuario, (usuario) => usuario.usuarioRol)
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'id' })
  usuario: Usuario

  @ManyToOne(() => Entidad, (entidad) => entidad.usuarioRoles, {
    nullable: true,
  })
  @JoinColumn({ name: 'id_entidad', referencedColumnName: 'id' })
  entidad: Entidad

  @OneToMany(() => TramitePaso, (tramitePaso) => tramitePaso.usuarioRol)
  tramitePaso: TramitePaso[]

  @OneToMany(
    () => TramitePasoOperador,
    (tramitePasoOperador) => tramitePasoOperador.usuarioRol
  )
  tramitePasoOperador: TramitePasoOperador[]

  constructor(data?: Partial<UsuarioRol>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || UsuarioRolEstado.ACTIVE
  }
}
