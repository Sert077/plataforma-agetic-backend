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
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { NodoEstado, PlantillaEstado } from '../constant'
import { Nodo } from './nodo.entity'
import { Entidad } from '@/application/entidad/entity'
dotenv.config()

@Check(UtilService.buildStatusCheck(PlantillaEstado))
@Entity({ name: 'plantillas', schema: process.env.DB_SCHEMA_MOTOR })
export class Plantilla extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Identificador único del plantilla',
  })
  id: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    nullable: false,
    comment: 'Nombre de la plantilla',
    length: 255,
  })
  nombre: string

  @Column({
    name: 'id_nodo',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla de nodos',
  })
  idNodo: string

  @Column({
    name: 'id_entidad',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla de entidades',
  })
  idEntidad: string

  @OneToOne(() => Nodo)
  @JoinColumn({ name: 'id_nodo', referencedColumnName: 'id' })
  nodo: Nodo

  @ManyToOne(() => Entidad)
  @JoinColumn({ name: 'id_entidad', referencedColumnName: 'id' })
  entidad: Entidad

  constructor(data?: Partial<Nodo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || NodoEstado.ACTIVE
  }
}
