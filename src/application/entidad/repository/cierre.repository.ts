import { DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'
import { EntidadEstado } from '../constants'
import { CierreDto } from '../dtos'
import { Cierre } from '../entity'

@Injectable()
export class CierreRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    cierreDto: CierreDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const res = await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .save(
        new Cierre({
          ...cierreDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
    return { id: res.id }
  }

  async obtenerProfundidad(idAncestro: string, transaccion?: EntityManager) {
    const query = await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .select('cierre.profundidad as profundidadMaxima')
      .where('cierre.idDescendiente = :idAncestro', { idAncestro: idAncestro })
      .getRawOne()
    const profundidadAncestro = query ? query.profundidadmaxima : 0

    return profundidadAncestro
  }

  async obtenerCierrePorIdEntidad(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .select('cierre.profundidad')
      .where('cierre.idDescendiente = :idEntidad', { idEntidad })
      .getOne()
  }

  async obtenerDescendientes(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .select(['cierre.idDescendiente'])
      .where('cierre.idAncestro = :id', { id })
      .andWhere('cierre.idAncestro != cierre.idDescendiente')
      .getMany()
  }

  async insertar(
    cierresDto: CierreDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const res = await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .insert(
        cierresDto.map((cierre) => {
          return new Cierre({ ...cierre, usuarioCreacion: usuarioAuditoria })
        })
      )
    const ids = res.identifiers.map((id) => id.id)
    return { ids: ids }
  }

  async obtenerEntidadRaiz(idEntidad: string, transaccion?: EntityManager) {
    const entidad = await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .leftJoinAndSelect('cierre.raiz', 'raiz')
      .select([
        'cierre',
        'raiz.id',
        'raiz.nombre',
        'raiz.sigla',
        'raiz.idEntidadGobBo',
        'raiz.estado',
      ])
      .where('cierre.idDescendiente = :idEntidad', { idEntidad })
      .getOne()
    return entidad?.raiz
  }

  async obtenerEntidadPadre(idEntidad: string, transaccion?: EntityManager) {
    const entidad = await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .leftJoinAndSelect('cierre.ancestro', 'ancestro')
      .where(
        'cierre.idDescendiente = :idEntidad and ancestro.estado = :estado',
        { idEntidad, estado: EntidadEstado.ACTIVO }
      )
      .getOne()
    return entidad?.ancestro
  }

  async obtenerNodosRaiz(transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .where('cierre.profundidad = :profundidad', { profundidad: 0 })
      .getMany()
  }

  async obtenerHijosDirectos(idEntidad: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .where('cierre.idRaiz = :idRaiz', { idRaiz: idEntidad })
      .andWhere('cierre.idAncestro = :idAncestro', { idAncestro: idEntidad })
      .getMany()
  }

  async obtenerHijos(idEntidad: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .where('cierre.idAncestro = :idAncestro', { idAncestro: idEntidad })
      .getMany()
  }

  async obtenerNodoPadre(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Cierre)
      .createQueryBuilder('cierre')
      .leftJoinAndSelect('cierre.descendiente', 'descendiente')
      .select([
        'cierre.id',
        'cierre.idRaiz',
        'cierre.idAncestro',
        'cierre.idDescendiente',
      ])
      .where('cierre.idDescendiente = :idDescendiente', { idDescendiente: id })
      .getOne()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
