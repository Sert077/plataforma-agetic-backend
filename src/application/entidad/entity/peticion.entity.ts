import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import {
  MetodoPeticionEnum,
  PeticionEstado,
  TipoPeticionEnum,
} from '../constants'
import { CategoriaPeticion } from '@/common/constants'
import { Entidad } from './entidad.entity'
import { Encabezado } from '../dtos'

dotenv.config()

@Check(UtilService.buildStatusCheck(PeticionEstado))
@Check(UtilService.buildCheck('tipo', TipoPeticionEnum))
@Check(UtilService.buildCheck('categoria', CategoriaPeticion))
@Check(UtilService.buildCheck('metodo', MetodoPeticionEnum))
@Entity({
  name: 'peticiones',
  schema: process.env.DB_SCHEMA_ENTIDADES,
})
export class Peticion extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Código único de la petición',
  })
  id: string

  @Column({
    name: 'titulo',
    type: 'varchar',
    comment: 'Titulo de la petición',
    nullable: false,
  })
  titulo: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    comment: 'descripcion de la petición',
    nullable: true,
  })
  descripcion: string

  @Column({
    name: 'tipo',
    type: 'varchar',
    comment: 'Tipo de la petición',
    nullable: false,
  })
  tipo: string

  @Column({
    name: 'categoria',
    type: 'varchar',
    comment: 'Categoria de la petición',
    nullable: false,
  })
  categoria: string

  @Column({
    name: 'codigo',
    type: 'varchar',
    comment: 'Codigo identificador de servicio',
    nullable: false,
  })
  codigo: string

  @Column({
    name: 'url_base',
    type: 'varchar',
    comment: 'URL Base de la petición',
    nullable: false,
    length: 250,
  })
  urlBase: string

  @Column({
    name: 'url_recurso',
    type: 'varchar',
    comment: 'URL Recurso de la petición',
    nullable: true,
  })
  urlRecurso?: string

  @Column({
    name: 'url_estado',
    type: 'varchar',
    comment: 'URL Estado de la petición',
    nullable: true,
  })
  urlEstado: string

  @Column({
    name: 'metodo',
    type: 'varchar',
    comment: 'metodo de la petición GET | POST | PATCH ',
    nullable: false,
  })
  metodo: string

  @Column({
    name: 'encabezados',
    type: 'jsonb',
    comment: 'Encabezados de la peticion',
    nullable: true,
  })
  encabezados: Encabezado[]

  @Column({
    name: 'parametros',
    type: 'jsonb',
    comment: 'parametros de la petición',
    nullable: true,
  })
  parametros: { [key: string]: any }

  @Column({
    name: 'parametros_ruta',
    type: 'jsonb',
    comment: 'parámetros dinámicos en la ruta',
    nullable: true,
  })
  parametrosRuta: { [key: string]: any }

  @Column({
    name: 'body',
    type: 'jsonb',
    comment: 'Cuerpo de la petición',
    nullable: true,
  })
  body: { [key: string]: any }

  @Column({
    name: 'respuesta',
    type: 'jsonb',
    comment: 'respuesta de la petición',
    nullable: true,
  })
  respuesta: { [key: string]: any }

  @Column({
    name: 'configuracion',
    type: 'jsonb',
    comment: 'configuracion de la petición',
    nullable: false,
  })
  configuracion: { [key: string]: any }

  @Column({
    name: 'respuesta_peticion',
    type: 'jsonb',
    comment: 'Respuesta de prueba de la petición',
    nullable: true,
  })
  respuestaPeticion: { [key: string]: any }

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    comment: 'Identificado foraneo de la entidad',
    nullable: true,
  })
  idEntidad: string

  @ManyToOne(() => Entidad, (entidad) => entidad.peticiones, {
    nullable: true,
  })
  @JoinColumn({ name: 'id_entidad', referencedColumnName: 'id' })
  entidad: Entidad

  constructor(data?: Partial<Peticion>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || PeticionEstado.INACTIVO
  }
}
