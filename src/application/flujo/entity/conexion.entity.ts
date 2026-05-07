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
} from 'typeorm'
import { ConexionEstado, ConexionTipo } from '../constant'
import { Nodo } from './nodo.entity'
import { MetadataDto } from '../dto/conexion.dto'

@Check(UtilService.buildCheck('tipo', ConexionTipo))
@Check(UtilService.buildStatusCheck(ConexionEstado))
@Entity({ name: 'conexiones', schema: process.env.DB_SCHEMA_MOTOR })
export class Conexion extends AuditoriaEntity {
  @PrimaryGeneratedColumn('uuid', {
    comment: 'Identificador único de conexión',
  })
  id: string

  @Column({
    type: 'uuid',
    nullable: false,
    comment: 'Destino de la conexión',
  })
  destino: string

  @Column({
    type: 'varchar',
    nullable: false,
    comment: 'Tipo de la conexión',
    enum: ConexionTipo,
  })
  tipo: string

  @Column({
    name: 'metadata',
    type: 'jsonb',
    comment: 'Metadata de la conexión',
  })
  metadata: MetadataDto

  @Column({
    name: 'id_nodo',
    type: 'uuid',
    nullable: false,
    comment: 'Clave foránea que referencia la tabla de nodos',
  })
  idNodo: string

  @ManyToOne(() => Nodo, (nodo) => nodo.conexiones)
  @JoinColumn({ name: 'id_nodo', referencedColumnName: 'id' })
  nodo: Nodo

  constructor(data?: Partial<Conexion>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || ConexionEstado.ACTIVE
  }
}
