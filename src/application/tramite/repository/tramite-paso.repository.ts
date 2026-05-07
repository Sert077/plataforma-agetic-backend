import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'

import { EstadoCertificado, TramitePasoEstado } from '../constants'

import { ActualizarTramitePasoDto, CrearTramitePasoDto } from '../dto'
import { TramitePaso } from '../entity/tramite-paso.entity'
import { Order, StatusBandejaTramitePaso } from '@/common/constants'
import { NodoTipo } from '@/application/flujo/constant'

@Injectable()
export class TramitePasoRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .select(['tramitePaso'])
      .where({ id })
      .getOne()
  }

  async buscarPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .where({ idTramiteCertificacion, estado: TramitePasoEstado.ACTIVO })
      .getOne()
  }

  async crear(
    crearTramitePasoDto: CrearTramitePasoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .save(
        new TramitePaso({
          ...crearTramitePasoDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async listar(idTramiteCertificacion: string, transaccion?: EntityManager) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .select([
        'tramitePaso.id',
        'tramitePaso.idTramiteCertificacion',
        'tramitePaso.idNodo',
        'tramitePaso.estado',
        'tramitePaso.estadoBandeja',
      ])
      .where('tramitePaso.idTramiteCertificacion = :idTramiteCertificacion', {
        idTramiteCertificacion,
      })
      .andWhere('tramitePaso.estado = :estado', {
        estado: TramitePasoEstado.ACTIVO,
      })

    return await query.getMany()
  }

  async listarPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoinAndSelect('tramitePaso.nodo', 'nodo')
      .select([
        'tramitePaso.id',
        'tramitePaso.idTramiteCertificacion',
        'tramitePaso.idNodo',
        'tramitePaso.estado',
        'nodo.id',
        'nodo.tipo',
        'nodo.codigo',
      ])
      .where('tramitePaso.idTramiteCertificacion = :id', {
        id: idTramiteCertificacion,
      })
      .andWhere('tramitePaso.estado = :estado', {
        estado: TramitePasoEstado.ACTIVO,
      })

    return await query.getMany()
  }

  async actualizar(
    id: string,
    tramitePasoDto: ActualizarTramitePasoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .update(
        { id },
        { ...tramitePasoDto, usuarioModificacion: usuarioAuditoria }
      )
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async listartPasosPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoin('tramitePaso.nodo', 'nodo')
      .leftJoinAndSelect('tramitePaso.notificacion', 'notificacion')
      .select([
        'tramitePaso.id',
        'tramitePaso.idNodo',
        'tramitePaso.idGrupo',
        'tramitePaso.idUsuarioRol',
        'tramitePaso.idTramiteCertificacion',
        'tramitePaso.estadoEditable',
        'tramitePaso.estadoCustom',
        'tramitePaso.estadoBandeja',
        'nodo.id',
        'nodo.nombre',
        'nodo.tipo',
        'nodo.configuracion',
        'nodo.idRecurso',
        'notificacion.id',
        'notificacion.urlRedireccion',
      ])
      .where('tramitePaso.idTramiteCertificacion = :idTramiteCertificacion', {
        idTramiteCertificacion,
      })
      .andWhere('tramitePaso.estado = :estado', {
        estado: TramitePasoEstado.ACTIVO,
      })
      .orderBy('tramitePaso.fechaModificacion', Order.ASC)
      .getMany()
  }

  async listarPasosPorIdCertificacionYIdNodo(
    idTramiteCertificacion: string,
    idNodo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .where({
        idTramiteCertificacion,
        estado: TramitePasoEstado.ACTIVO,
        idNodo,
      })
      .getMany()
  }

  async crearPasoTramite(
    crearTramitePaso: Partial<TramitePaso>,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .save(crearTramitePaso)
  }

  async obtenerPasoPorIdCertificacionYIdNodo(
    idTramiteCertificacion: string,
    idNodo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .where({
        idTramiteCertificacion,
        estado: TramitePasoEstado.ACTIVO,
        idNodo,
      })
      .getOne()
  }

  async listartPasosTypoCertificadoPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const query = await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoin('tramitePaso.nodo', 'nodo')
      .select(['tramitePaso', 'nodo.id', 'nodo.tipo'])
      .where('tramitePaso.idTramiteCertificacion = :idTramiteCertificacion', {
        idTramiteCertificacion,
      })
      .andWhere('tramitePaso.estado = :estado', {
        estado: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramitePaso.estadoEditable IN (:...estadoEditable)', {
        estadoEditable: [
          EstadoCertificado.CERTIFICADO_GENERADO,
          EstadoCertificado.PARA_FIRMA,
          EstadoCertificado.CERTIFICACION_EXITOSA,
        ],
      })
      .andWhere('nodo.tipo = :tipoNodo', {
        tipoNodo: NodoTipo.CERTIFICADO,
      })
      .orderBy('tramitePaso.fechaModificacion', Order.ASC)

    return await query.getMany()
  }

  async listartPasosTypoFormularioPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    idUsuarioRolSolicitante: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoin('tramitePaso.nodo', 'nodo')
      .select(['tramitePaso', 'nodo.id', 'nodo.tipo'])
      .where('tramitePaso.idTramiteCertificacion = :idTramiteCertificacion', {
        idTramiteCertificacion,
      })
      .andWhere('tramitePaso.idUsuarioRol = :idUsuarioRolSolicitante', {
        idUsuarioRolSolicitante,
      })
      .andWhere('tramitePaso.estado = :estado', {
        estado: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramitePaso.estadoBandeja in (:...estadosBandeja)', {
        estadosBandeja: [
          StatusBandejaTramitePaso.CONCLUIDO,
          StatusBandejaTramitePaso.PARA, //se agrego para en caso de que se quiera ver la infomacion de la solicitud observada
        ],
      })
      .andWhere('nodo.tipo = :tipoNodo', {
        tipoNodo: NodoTipo.FORM,
      })
      .orderBy('tramitePaso.fechaModificacion', Order.ASC)
      .getMany()
  }

  async actualizarEstadoCustom(
    idTramitePaso: string,
    estado: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .update()
      .set({ estado })
      .where('id = :id', { id: idTramitePaso })
  }

  async obtenerUltimoPasoPorIdNodo(idNodo: string) {
    return await this.dataSource
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoinAndSelect('tramitePaso.nodo', 'nodo')
      .select([
        'tramitePaso',
        'nodo.id',
        'nodo.tipo',
        'nodo.idRecurso',
        'nodo.fechaCreacion',
      ])
      .where(
        'tramitePaso.idNodo = :idNodo AND tramitePaso.estado = :estado AND tramitePaso.estadoBandeja = :estadoBandeja',
        {
          idNodo,
          estado: TramitePasoEstado.ACTIVO,
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        }
      )
      .orderBy('tramitePaso.fechaCreacion', Order.DESC)
      .getOne()
  }

  async obtenerPasoPorId(idTramitePaso: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoinAndSelect('tramitePaso.grupo', 'grupo')
      .leftJoinAndSelect('tramitePaso.notificacion', 'notificacion')
      .leftJoinAndSelect('tramitePaso.nodo', 'nodo')
      .leftJoinAndSelect('nodo.asignacionesPermisos', 'asignacionesPermisos')
      .leftJoinAndSelect(
        'tramitePaso.tramiteCertificacion',
        'tramiteCertificacion'
      )
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .where({ id: idTramitePaso })
      .getOne()
  }

  async buscarPorCiteIdEntidad(
    cite: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoin('tramitePaso.tramiteCertificacion', 'tramiteCertificacion')
      .leftJoin('tramiteCertificacion.tramite', 'tramite')
      .where('tramitePaso.cite = :cite AND tramite.idEntidad = :idEntidad', {
        cite,
        idEntidad,
      })
      .getOne()
  }

  async obtenerProductosDeUnPaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoin('tramitePaso.nodo', 'nodo')
      .leftJoin('tramitePaso.tramiteProductos', 'tramiteProductos')
      .leftJoin('tramitePaso.tramiteCertificacion', 'tramiteCertificacion')
      .leftJoin('tramiteCertificacion.tramite', 'tramite')
      .select([
        'tramitePaso.id',
        'tramitePaso.estadoBandeja',
        'tramitePaso.estadoEditable',
        'tramitePaso.estadoCustom',
        'tramiteProductos.id',
        'tramiteProductos.descripcion',
        'tramiteProductos.precioUnitario',
        'tramiteProductos.cantidad',
        'nodo.id',
        'nodo.tipo',
        'tramiteCertificacion.id',
        'tramiteCertificacion.estado',
        'tramiteCertificacion.camino',
      ])
      .where({ id: idTramitePaso })
      .getOne()
  }

  async obtenerPasoNodo(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoinAndSelect('tramitePaso.nodo', 'nodo')
      .where({ id })
      .getOne()
  }

  async obtenerTodosLosPasosTramiteCertificacionValidacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .select([
        'tramitePaso.id',
        'tramitePaso.idTramiteCertificacion',
        'tramitePaso.idUsuarioRol',
      ])
      .where({ idTramiteCertificacion })
      .getMany()
  }

  async obtenerPasoPorCiteCertificado(
    cite: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion || this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoinAndSelect(
        'tramitePaso.tramiteCertificacion',
        'tramiteCertificacion'
      )
      .where(
        'tramitePaso.cite = :cite AND tramitePaso.estado = :estado AND tramitePaso.estadoEditable = :estadoEditable',
        {
          cite,
          estado: TramitePasoEstado.ACTIVO,
          estadoEditable: EstadoCertificado.CERTIFICACION_EXITOSA,
        }
      )
      .getOne()
  }

  async obtenerPasoPorCiteCertificadoInfo(
    cite: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion || this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoinAndSelect(
        'tramitePaso.tramiteCertificacion',
        'tramiteCertificacion'
      )
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .where(
        'tramitePaso.cite = :cite AND tramitePaso.estado = :estado AND (tramitePaso.estadoEditable = :certificacionExitosa OR tramitePaso.estadoEditable = :certificadoAnulado)',
        {
          cite,
          estado: TramitePasoEstado.ACTIVO,
          certificacionExitosa: EstadoCertificado.CERTIFICACION_EXITOSA,
          certificadoAnulado: EstadoCertificado.CERTIFICADO_ANULADO,
        }
      )
      .getOne()
  }

  async obtenerCantidadPasosPorTipo(
    idTramiteCertificacion: string,
    tipo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePaso)
      .createQueryBuilder('tramitePaso')
      .leftJoinAndSelect('tramitePaso.nodo', 'nodo')
      .where({ idTramiteCertificacion })
      .andWhere('nodo.tipo = :tipo', { tipo })
      .andWhere('tramitePaso.estado = :estado', {
        estado: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramitePaso.estadoEditable != :estadoEditable', {
        estadoEditable: EstadoCertificado.CERTIFICADO_ANULADO,
      })
      .getCount()
  }
}
