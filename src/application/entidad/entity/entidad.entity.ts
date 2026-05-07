import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'

import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UsuarioRol } from '../../../core/authorization/entity/usuario-rol.entity'
import { TramiteArchivo } from '@/application/tramite/entity/tramite-archivo.entity'
import { Tramite } from '@/application/tramite/entity/tramite.entity'
import { UtilService } from '../../../common/lib/util.service'
import { EntidadEstado } from '../constants'
import { Cierre } from './cierre.entity'
import { Formulario } from './formulario.entity'
import { Archivo } from './archivo.entity'
import { Objeto } from './objeto.entity'
import { Peticion } from './peticion.entity'
import { Credencial } from './credencial.entity'
import { TramiteEntidad } from '@/application/tramite/entity/tramite-entidad.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(EntidadEstado))
@Entity({
  name: 'entidades',
  schema: process.env.DB_SCHEMA_ENTIDADES,
})
export class Entidad extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la entidad',
  })
  id: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    comment: 'Nombre de la entidad',
    nullable: false,
    length: 250,
  })
  nombre: string

  @Column({
    name: 'sigla',
    type: 'varchar',
    comment: 'Sigla de la entidad',
    nullable: false,
    length: 250,
  })
  sigla: string

  @Column({
    name: 'id_entidad_gobbo',
    type: 'integer',
    comment: 'Id de la entidad en Gob.bo',
    nullable: true,
  })
  idEntidadGobBo: number

  @OneToMany(() => UsuarioRol, (usuarioRol) => usuarioRol.entidad)
  usuarioRoles: UsuarioRol[]

  @OneToMany(() => Cierre, (cierre) => cierre.ancestro)
  cierresAncestros: Cierre[]

  @OneToMany(() => Cierre, (cierre) => cierre.descendiente)
  cierresDescendientes: Cierre[]

  @OneToMany(() => Cierre, (cierre) => cierre.raiz)
  cierreRaices: Cierre[]

  @OneToMany(() => Tramite, (tramite) => tramite.entidad)
  tramites: Tramite[]

  @OneToMany(() => Formulario, (formulario) => formulario.entidad)
  formularios: Formulario[]

  @OneToMany(() => Archivo, (archivo) => archivo.entidad)
  archivos: Archivo[]

  @OneToMany(() => Objeto, (objeto) => objeto.entidad)
  objetos: Objeto[]

  @OneToMany(() => TramiteArchivo, (tramiteArchivo) => tramiteArchivo.entidad)
  tramiteArchivos: TramiteArchivo[]

  @OneToMany(() => Peticion, (peticion) => peticion.entidad)
  peticiones: Peticion[]

  @OneToMany(() => Credencial, (credencial) => credencial.entidad)
  credenciales: Credencial[]

  @OneToMany(() => TramiteEntidad, (tramiteEntidad) => tramiteEntidad.entidad)
  tramiteEntidades: TramiteEntidad[]

  constructor(data?: Partial<Entidad>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || EntidadEstado.ACTIVO
  }
}
