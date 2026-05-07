import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import {
  FiltroPeticionDto,
  ActualizarEstadoPeticionDto,
  ActualizarPeticionDto,
  ActualizarPeticionPublicadoDto,
  PeticionDto,
} from '../dtos'
import { EstadoFormulario, PeticionEstado } from '../constants'
import { Formulario, Peticion } from '../entity'

@Injectable()
export class PeticionRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerPorId(idPeticion: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Peticion)
      .createQueryBuilder('peticion')
      .select([
        'peticion.id',
        'peticion.titulo',
        'peticion.descripcion',
        'peticion.tipo',
        'peticion.categoria',
        'peticion.urlBase',
        'peticion.urlRecurso',
        'peticion.urlEstado',
        'peticion.metodo',
        'peticion.encabezados',
        'peticion.parametros',
        'peticion.parametrosRuta',
        'peticion.body',
        'peticion.respuesta',
        'peticion.configuracion',
        'peticion.respuestaPeticion',
        'peticion.idEntidad',
        'peticion.estado',
        'peticion.codigo',
      ])
      .where({ id: idPeticion })
      .getOne()
  }

  async obtenerPorIdYEntidad(
    idPeticion: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Peticion)
      .createQueryBuilder('peticion')
      .select([
        'peticion.id',
        'peticion.titulo',
        'peticion.descripcion',
        'peticion.tipo',
        'peticion.categoria',
        'peticion.urlBase',
        'peticion.urlRecurso',
        'peticion.urlEstado',
        'peticion.metodo',
        'peticion.encabezados',
        'peticion.parametros',
        'peticion.parametrosRuta',
        'peticion.body',
        'peticion.respuesta',
        'peticion.configuracion',
        'peticion.respuestaPeticion',
        'peticion.idEntidad',
        'peticion.estado',
        'peticion.codigo',
      ])
      .where({ id: idPeticion })
      .andWhere('peticion.idEntidad = :idEntidad', { idEntidad })
      .getOne()
  }

  async crear(
    peticionDto: PeticionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const resultado = await (transaccion ?? this.dataSource)
      .getRepository(Peticion)
      .save(new Peticion({ ...peticionDto, usuarioCreacion: usuarioAuditoria }))
    return { id: resultado.id }
  }

  async actualizar(
    id: string,
    peticionDto:
      | ActualizarEstadoPeticionDto
      | ActualizarPeticionDto
      | ActualizarPeticionPublicadoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const peticion = new Peticion(peticionDto)

    await (transaccion ?? this.dataSource)
      .getRepository(Peticion)
      .update({ id }, { ...peticion, usuarioModificacion: usuarioAuditoria })
    return
  }

  async listar(
    idEntidad: string,
    filtroPeticionDto: FiltroPeticionDto,
    transaccion?: EntityManager
  ) {
    const { limite, saltar, filtro, orden, sentido, categoria, estado, tipo } =
      filtroPeticionDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(Peticion)
      .createQueryBuilder('peticion')
      .where('peticion.idEntidad = :idEntidad', { idEntidad })
      .andWhere('peticion.estado != :estado', {
        estado: PeticionEstado.BORRADO,
      })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'titulo':
        query.addOrderBy('peticion.titulo', sentido)
        break
      case 'descripcion':
        query.addOrderBy('peticion.descripcion', sentido)
        break
      case 'categoria':
        query.addOrderBy('peticion.categoria', sentido)
        break
      default:
        query.addOrderBy('peticion.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('peticion.titulo ilike :filtro', { filtro: `%${filtro}%` })
          qb.orWhere('peticion.categoria ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('peticion.descripcion ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    if (categoria) {
      query.andWhere('peticion.categoria in (:...categorias)', {
        categorias: categoria,
      })
    }

    if (tipo) {
      query.andWhere('peticion.tipo in (:...tipo)', {
        tipo,
      })
    }

    if (estado) {
      query.andWhere('peticion.estado = :estadoVisible', {
        estadoVisible: estado,
      })
    }
    query.select([
      'peticion.id',
      'peticion.estado',
      'peticion.titulo',
      'peticion.descripcion',
      'peticion.categoria',
      'peticion.urlBase',
      'peticion.urlRecurso',
      'peticion.tipo',
      'peticion.metodo',
      'peticion.configuracion',
    ])
    return await query.getManyAndCount()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async servicioEnUso(
    idServicio: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Formulario)
      .createQueryBuilder('formulario')
      .where(
        `formulario.idEntidad = :idEntidad and formulario.estado = :estado and formulario.servicios similar to '%7be73ce3-9cff-4ab6-8dcb-984d34daea48%'`,
        {
          idEntidad,
          estado: EstadoFormulario.PUBLICADO,
          idServicio,
        }
      )
      .select(['formulario.id', 'formulario.nombre'])
      .getMany()
  }

  async obtenerPorCodigo(
    codigo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Peticion)
      .createQueryBuilder('peticion')
      .where({ codigo, idEntidad, estado: PeticionEstado.PUBLICADO })
      .getOne()
  }
}
