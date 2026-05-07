import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { Formulario } from '../entity'
import { EstadoFormulario } from '../constants'
import { FiltroFormularioDto, FormularioDto } from '../dtos'

@Injectable()
export class FormularioRepository {
  constructor(private dataSource: DataSource) {}

  async listar(
    filtroFormularioDto: FiltroFormularioDto,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const { filtro, limite, saltar, orden, sentido, estado, tipo, desdeHasta } =
      filtroFormularioDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .select([
        'formulario.id',
        'formulario.versionMayor',
        'formulario.versionMenor',
        'formulario.nombre',
        'formulario.descripcion',
        'formulario.tipo',
        'formulario.codigoFormulario',
        'formulario.estado',
        'formulario.fechaModificacion',
      ])
      .where('formulario.estado in (:...estados)', {
        estados: [
          EstadoFormulario.INACTIVO,
          EstadoFormulario.PUBLICADO,
          EstadoFormulario.DESPUBLICADO,
        ],
      })
      .andWhere('formulario.idEntidad = :idEntidad', { idEntidad })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombre':
        query.orderBy('formulario.nombre', sentido)
        break
      case 'tipo':
        query.orderBy('formulario.tipo', sentido)
        break
      case 'estado':
        query.orderBy('formulario.estado', sentido)
        break
      case 'codigo':
        query.orderBy('formulario.codigoFormulario', sentido)
        break
      case 'fechaModificacion':
        query.orderBy('formulario.fechaModificacion', sentido)
        break
      default:
        query.addOrderBy('formulario.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('formulario.nombre ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('formulario.codigoFormulario ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    if (estado) {
      query.andWhere('formulario.estado in (:...estado)', {
        estado: estado,
      })
    }

    if (tipo) {
      query.andWhere('formulario.tipo = :tipo', { tipo })
    }

    if (desdeHasta) {
      const [desdeRaw, hastaRaw] = desdeHasta.split(' ')
      const desde = `${desdeRaw} 00:00:00`
      const hasta = `${hastaRaw} 23:59:59`
      query.andWhere(
        new Brackets((qb) => {
          qb.where('formulario.fechaModificacion >= :desde', {
            desde: desde,
          }).andWhere('formulario.fechaModificacion <= :hasta', {
            hasta: hasta,
          })
        })
      )
    }

    return await query.getManyAndCount()
  }

  async listaSimple(idEntidad: string, transaccion?: EntityManager) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where('formulario.estado = :estado', {
        estado: EstadoFormulario.PUBLICADO,
      })
      .andWhere('formulario.idEntidad = :idEntidad', { idEntidad })
      .select([
        'formulario.id',
        'formulario.version',
        'formulario.nombre',
        'formulario.descripcion',
        'formulario.codigo',
        'formulario.tipo',
        'formulario.estado',
        'formulario.codigoFormulario',
      ])
    return await query.getMany()
  }

  async buscarPorId(idFormulario: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where({ id: idFormulario })
      .andWhere('formulario.estado != :estado', {
        estado: EstadoFormulario.BORRADO,
      })
      .select([
        'formulario.id',
        'formulario.versionMayor',
        'formulario.versionMenor',
        'formulario.nombre',
        'formulario.descripcion',
        'formulario.codigo',
        'formulario.hash',
        'formulario.idEntidad',
        'formulario.estado',
        'formulario.tipo',
        'formulario.codigoFormulario',
        'formulario.cite',
        'formulario.servicios',
        'formulario.vigencia',
        'formulario.metadata',
      ])
      .getOne()
  }

  async buscarPorIdYEntidad(
    idFormulario: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where({ id: idFormulario })
      .andWhere(
        'formulario.estado != :estado and formulario.idEntidad = :idEntidad',
        {
          estado: EstadoFormulario.BORRADO,
          idEntidad,
        }
      )
      .select([
        'formulario.id',
        'formulario.versionMayor',
        'formulario.versionMenor',
        'formulario.nombre',
        'formulario.descripcion',
        'formulario.codigo',
        'formulario.hash',
        'formulario.idEntidad',
        'formulario.estado',
        'formulario.tipo',
        'formulario.codigoFormulario',
        'formulario.cite',
        'formulario.vigencia',
      ])
      .getOne()
  }

  async existeFormularioPublicado(codigo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where('formulario.codigo = :codigo and formulario.estado = :estado ', {
        codigo,
        estado: EstadoFormulario.PUBLICADO,
      })
      .select([
        'formulario.id',
        'formulario.version',
        'formulario.nombre',
        'formulario.descripcion',
        'formulario.codigo',
        'formulario.hash',
        'formulario.idEntidad',
        'formulario.tipo',
        'formulario.codigoFormulario',
        'formulario.estado',
      ])
      .getOne()
  }

  async actualizar(
    id: string,
    formularioDto: Partial<Formulario>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource).getRepository(Formulario).update(
      { id },
      {
        ...formularioDto,
        usuarioModificacion: usuarioAuditoria,
      }
    )
    return
  }

  async crear(
    formularioDto: FormularioDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const formulario = await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .save(
        new Formulario({ ...formularioDto, usuarioCreacion: usuarioAuditoria })
      )
    return { id: formulario.id }
  }

  async obtenerUltimaVersion(
    codigoFormulario: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .select([
        'formulario.id',
        'formulario.nombre',
        'formulario.versionMayor',
        'formulario.versionMenor',
        'formulario.estado',
        'formulario.codigoFormulario',
      ])
      .where({ codigoFormulario, idEntidad })
      .andWhere('formulario.estado IN (:...estados)', {
        estados: [EstadoFormulario.PUBLICADO, EstadoFormulario.DESPUBLICADO],
      })
      .orderBy('formulario.versionMayor', 'DESC')
      .addOrderBy('formulario.versionMenor', 'DESC')
      .getOne()
  }

  async listarVersionesFormulario(
    codigoFormulario: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where({ codigoFormulario, idEntidad })
      .andWhere('formulario.estado in (:...estados)', {
        estados: [
          EstadoFormulario.PUBLICADO,
          EstadoFormulario.INACTIVO,
          EstadoFormulario.DESPUBLICADO,
        ],
      })
      .select([
        'formulario.id',
        'formulario.versionMayor',
        'formulario.versionMenor',
        'formulario.nombre',
        'formulario.descripcion',
        'formulario.codigo',
        'formulario.estado',
        'formulario.tipo',
        'formulario.codigoFormulario',
      ])
      .orderBy('formulario.versionMayor', 'DESC')
      .addOrderBy('formulario.versionMenor', 'DESC')

    return await query.getMany()
  }

  async buscarMontoServicio(idServicio: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where(
        'formulario.servicios ILIKE :servicio AND formulario.estado = :estadoFormulario',
        {
          servicio: `%${idServicio}%`,
          estadoFormulario: EstadoFormulario.PUBLICADO,
        }
      )
      .getCount()
  }

  async buscarPorCite(
    cite: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where(
        'formulario.cite = :cite AND formulario.idEntidad = :idEntidad AND formulario.estado IN (:...estados)',
        {
          cite,
          idEntidad,
          estados: [EstadoFormulario.PUBLICADO, EstadoFormulario.INACTIVO],
        }
      )
      .getOne()
  }

  async buscarPorCodigo(
    codigo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where({
        codigo,
        idEntidad,
        estado: EstadoFormulario.PUBLICADO,
      })
      .getOne()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
