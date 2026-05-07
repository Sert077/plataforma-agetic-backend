import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { BitacoraTramite } from '../entity/bitacora-tramite.entity'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { CrearBitacoraTramiteDto } from '../dto'

@Injectable()
export class BitacoraTramiteRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    bitacoraTramiteDto: CrearBitacoraTramiteDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(BitacoraTramite)
      .save(
        new BitacoraTramite({
          ...bitacoraTramiteDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async obternerPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(BitacoraTramite)
      .createQueryBuilder('bitacoraTramite')
      .select([
        'bitacoraTramite.id',
        'bitacoraTramite.estado',
        'bitacoraTramite.idTramitePaso',
      ])
      .where('bitacoraTramite.idTramitePaso = :idTramitePaso', {
        idTramitePaso,
      })
      .getMany()
  }

  async listar(
    idTramiteCertificacion: string,
    filtroBitacoraTramite: PaginacionQueryDto,
    transaccion?: EntityManager
  ) {
    const { limite, saltar } = filtroBitacoraTramite
    const query = (transaccion ?? this.dataSource)
      .getRepository(BitacoraTramite)
      .createQueryBuilder('bitacoraTramite')
      .leftJoinAndSelect('bitacoraTramite.tramitePaso', 'tramitePaso')
      .leftJoinAndSelect(
        'tramitePaso.tramiteCertificacion',
        'tramiteCertificacion'
      )
      .leftJoinAndSelect('tramitePaso.grupo', 'grupo')
      .leftJoinAndSelect('tramitePaso.nodo', 'nodo')
      .leftJoinAndSelect('tramitePaso.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'bitacoraTramite.id',
        'bitacoraTramite.estado',
        'bitacoraTramite.estadoPaso',
        'bitacoraTramite.idTramitePaso',
        'bitacoraTramite.fechaCreacion',
        'nodo.id',
        'nodo.nombre',
        'nodo.tipo',
        'nodo.idRecurso',
        'tramitePaso.idNodo',
        'tramitePaso.idUsuarioRol',
        'tramitePaso.estadoBandeja',
        'usuarioRol.id',
        'usuarioRol.idRol',
        'rol.id',
        'rol.nombre',
        'grupo.id',
        'grupo.nombre',
      ])
      .where('tramitePaso.idTramiteCertificacion = :idTramiteCertificacion', {
        idTramiteCertificacion,
      })
      .andWhere('nodo.id = tramitePaso.idNodo')
      .orderBy('bitacoraTramite.fechaCreacion', 'DESC')
      .addOrderBy('bitacoraTramite.estadoPaso', 'DESC')
      .take(limite)
      .skip(saltar)

    return await query.getManyAndCount()
  }
}
