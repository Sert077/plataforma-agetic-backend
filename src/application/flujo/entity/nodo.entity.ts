import { AuditoriaEntity } from '@/common/entity/auditoria.entity'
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
import dotenv from 'dotenv'
import { UtilService } from '@/common/lib/util.service'
import { ConexionTipo, NodoEstado, NodoTipo } from '../constant'
import { Flujo } from './flujo.entity'
import { Conexion } from './conexion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { AsignacionPermiso } from './asignacion-permiso.entity'
import { PosicionDto } from '../dto/nodo.dto'
dotenv.config()

@Check(UtilService.buildCheck('tipo', NodoTipo))
@Check(UtilService.buildStatusCheck(NodoEstado))
@Entity({ name: 'nodos', schema: process.env.DB_SCHEMA_MOTOR })
export class Nodo extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Identificador único del nodo',
  })
  id: string

  @Column({
    name: 'posicion',
    type: 'jsonb',
    nullable: false,
    comment: 'Posición del nodo',
  })
  posicion: PosicionDto

  @Column({
    name: 'nombre',
    type: 'varchar',
    nullable: false,
    comment: 'Nombre del nodo',
    length: 255,
  })
  nombre: string

  @Column({
    name: 'descripcion',
    type: 'varchar',
    nullable: true,
    comment: 'Descripción del nodo',
    length: 1000,
  })
  descripcion: string

  @Column({
    type: 'varchar',
    nullable: false,
    comment: 'Tipo del nodo',
  })
  tipo: string

  @Column({
    name: 'codigo',
    type: 'varchar',
    nullable: false,
    unique: false,
    comment: 'Código del nodo',
  })
  codigo: string

  @Column({
    name: 'configuracion',
    type: 'jsonb',
    nullable: true,
    comment: 'Json que guarda la configuración del nodo',
  })
  configuracion: Record<string, any>

  @Column({
    name: 'id_recurso',
    type: 'uuid',
    nullable: true,
    comment: 'Identificador referencial del recurso',
  })
  idRecurso: string | null

  @Column({
    name: 'id_flujo',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla de flujos',
  })
  idFlujo: string

  @Column({
    type: 'varchar',
    nullable: true,
    comment: 'Tipo de la conexión',
    enum: ConexionTipo,
  })
  camino: string

  @ManyToOne(() => Flujo, (flujo) => flujo.nodos)
  @JoinColumn({ name: 'id_flujo', referencedColumnName: 'id' })
  flujo: Flujo

  @OneToMany(() => Conexion, (conexion) => conexion.nodo)
  conexiones: Conexion[]

  @OneToMany(
    () => AsignacionPermiso,
    (asignacionPermiso) => asignacionPermiso.nodo
  )
  asignacionesPermisos: AsignacionPermiso[]

  @OneToMany(() => TramitePaso, (tramitePaso) => tramitePaso.nodo)
  tramitePasos: TramitePaso[]

  constructor(data?: Partial<Nodo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || NodoEstado.ACTIVE
  }
}
