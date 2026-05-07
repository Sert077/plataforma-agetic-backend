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
import { UtilService } from '@/common/lib/util.service'
import { CredencialEstado, TipoCredencial } from '../constants'
import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
import { Entidad } from './entidad.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(CredencialEstado))
@Entity({ name: 'credenciales', schema: process.env.DB_SCHEMA_ENTIDADES })
export class Credencial extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la credencial',
  })
  id: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    length: 255,
    comment: 'Nombre de la credencial',
    nullable: false,
  })
  nombre: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    length: 1000,
    comment: 'Descripción de la credencial',
    nullable: true,
  })
  descripcion: string

  @Column({
    name: 'credencial',
    type: 'text',
    comment: 'Código de la credencial',
    nullable: false,
  })
  credencial: string

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    comment: 'Referencia de la entidad a la cúal pertenece el credencial',
    nullable: false,
  })
  idEntidad: string

  @Column({
    name: 'tipo',
    type: 'varchar',
    default: TipoCredencial.TOKEN,
    comment: 'Tipo de la credencial',
    nullable: false,
  })
  tipo: string

  @Column({
    name: 'contrasena',
    type: 'varchar',
    comment: 'Contraseña del certificado p12',
    nullable: true,
  })
  contrasena?: string

  @Column({
    name: 'codigo',
    type: 'varchar',
    comment: 'Código identificador de credencial',
    nullable: false,
  })
  codigo: string

  @ManyToOne(() => Entidad, (entidad) => entidad.credenciales, {
    nullable: true,
  })
  @JoinColumn({ name: 'id_entidad', referencedColumnName: 'id' })
  entidad: Entidad

  constructor(data?: Partial<Credencial>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || CredencialEstado.INACTIVO
  }
}
