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
  Unique,
} from 'typeorm'
import { GrupoUsuarioEstado } from '../../../application/flujo/constant'
import { Grupo } from './grupo.entity'
import { Usuario } from '@/core/usuario/entity/usuario.entity'

@Check(UtilService.buildStatusCheck(GrupoUsuarioEstado))
@Entity({ name: 'grupos_usuarios', schema: process.env.DB_SCHEMA_USUARIOS })
@Unique(['idUsuario', 'idGrupo'])
export class GrupoUsuario extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de grupos-usuarios',
  })
  id: string

  @Column({
    name: 'id_grupo',
    type: 'uuid',
    comment: 'Referencia a un grupo',
    nullable: false,
  })
  idGrupo: string

  @Column({
    name: 'id_usuario',
    type: 'uuid',
    comment: 'Referencia al usuario perteneciente a un grupo',
    nullable: false,
  })
  idUsuario: string

  @ManyToOne(() => Grupo, (grupo) => grupo.grupoUsuario, { nullable: false })
  @JoinColumn({ name: 'id_grupo', referencedColumnName: 'id' })
  grupo: Grupo

  @ManyToOne(() => Usuario, (usuario) => usuario.grupoUsuario, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'id' })
  usuario: Usuario

  constructor(data?: Partial<GrupoUsuario>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || GrupoUsuarioEstado.ACTIVE
  }
}
