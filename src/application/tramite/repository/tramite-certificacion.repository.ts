import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'

import { Order, StatusBandejaTramitePaso } from '@/common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  AccionTramitePaso,
  CaminoTramiteCertificacion,
  EstadoCertificado,
  EstadoFormulario,
  EstadoIop,
  Populares,
  TipoTramiteArchivoEnum,
  TramiteArchivoEstado,
  TramiteCertificacionEstado,
  TramiteCertificacionTipo,
  TramiteEntidadEstado,
  TramitePasoEstado,
} from '../constants'
import {
  ActualizarTramiteCertificacionDto,
  AgenciaFilterDto,
  CrearTramiteCertificacionDto,
  FiltroTramiteFallidoDto,
  FiltroTramiteSeguimientoDto,
  PaginacionTramiteDto,
} from '../dto'
import { TramiteCertificacion } from '../entity/tramite-certificacion.entity'
import { Formulario } from '@/application/entidad/entity/formulario.entity'
import { TramitePaso } from '../entity/tramite-paso.entity'
import { obtenerCondicionEntidad } from '../util/filtro-agencia'

@Injectable()
export class TramiteCertificacionRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .where({ id })
      .getOne()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect('tramite.catalogoTramite', 'catalogoTramite')
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierresDescendientes')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .leftJoinAndSelect('tramitePasoActual.nodo', 'nodo')
      .leftJoinAndSelect('nodo.asignacionesPermisos', 'asignacionesPermisos')
      .leftJoinAndSelect('tramitePasoActual.grupo', 'grupo')
      .leftJoinAndSelect('tramitePasoActual.notificacion', 'notificacion')
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'tramiteCertificacion.id',
        'tramiteCertificacion.tipo',
        'tramiteCertificacion.camino',
        'tramiteCertificacion.estado',
        'tramiteCertificacion.codigo',
        'tramiteCertificacion.idFlujo',
        'tramiteCertificacion.idTramite',
        'tramiteCertificacion.idUsuarioSolicitante',
        'tramiteCertificacion.idTramiteRectificacion',
        'tramiteCertificacion.idTramitePasoActual',
        'tramiteCertificacion.idEntidadActual',
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.estado',
        'tramite.idEntidad',
        'catalogoTramite.idTramite',
        'entidad.id',
        'entidad.nombre',
        'entidad.estado',
        'cierresDescendientes.id',
        'cierresDescendientes.idRaiz',
        'cierresDescendientes.estado',
        'usuario.id',
        'usuario.estado',
        'usuario.idPersona',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.tipoDocumento',
        'tramitePasoActual.id',
        'tramitePasoActual.estado',
        'tramitePasoActual.idNodo',
        'tramitePasoActual.idGrupo',
        'tramitePasoActual.estadoBandeja',
        'tramitePasoActual.estadoEditable',
        'tramitePasoActual.idUsuarioRol',
        'nodo.id',
        'nodo.nombre',
        'nodo.estado',
        'nodo.tipo',
        'nodo.tipo',
        'nodo.idRecurso',
        'nodo.configuracion',
        'nodo.idFlujo',
        'nodo.codigo',
        'nodo.camino',
        'asignacionesPermisos.id',
        'asignacionesPermisos.idGrupo',
        'asignacionesPermisos.idNodo',
        'asignacionesPermisos.permisos',
        'notificacion.id',
        'notificacion.urlRedireccion',
        'grupo',
      ])
      .where({ id })
      .getOne()
  }

  async buscarPorCodigoTransaccion(
    codigoTransaccion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .leftJoinAndSelect('tramitePasoActual.tramitePagos', 'tramitePago')
      .select(['tramiteCertificacion.id'])
      .where('tramitePago.codigoTransaccion = :codigoTransaccion', {
        codigoTransaccion,
      })
      .getOne()
  }

  async crear(
    tramiteCertificacionDto: CrearTramiteCertificacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .save(
        new TramiteCertificacion({
          ...tramiteCertificacionDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async listar(
    paginacionQueryDto: PaginacionQueryDto,
    idTramite: string,
    transaccion?: EntityManager
  ) {
    const { limite, orden, saltar, sentido, filtro } = paginacionQueryDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .select([
        'tramiteCertificacion.id',
        'tramiteCertificacion.idTramite',
        'tramiteCertificacion.idFlujo',
        'tramiteCertificacion.tipo',
        'tramiteCertificacion.estado',
      ])
      .where('tramiteCertificacion.idTramite = :idTramite', { idTramite })
      .andWhere('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.ACTIVO,
      })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'tipo':
        query.orderBy('tramiteCertificacion.tipo', sentido)
        break
      default:
        query.orderBy('tramiteCertificacion.tipo', sentido)
        break
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('tramiteCertificacion.tipo like :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    return await query.getManyAndCount()
  }

  async actualizar(
    id: string,
    tramiteCertificacionDto: ActualizarTramiteCertificacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .update(
        { id },
        { ...tramiteCertificacionDto, usuarioModificacion: usuarioAuditoria }
      )
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async obtenerTramitesPendientesDerivadosAGrupos(
    paginacionQueryDto: PaginacionTramiteDto,
    agenciaFilter: AgenciaFilterDto,
    transaccion?: EntityManager
  ) {
    const {
      limite,
      orden,
      sentido,
      saltar,
      desdeHasta,
      codigoTramite,
      solicitante,
      firma,
    } = paginacionQueryDto
    const { esUnidadCertificadora, idEntidad, idsGrupo } = agenciaFilter

    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramiteEntidades',
        'tramiteEntidad',
        'tramiteEntidad.estado = :estadoTramiteEntidad',
        { estadoTramiteEntidad: TramiteEntidadEstado.ACTIVO }
      )
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePasos')
      .leftJoinAndSelect('tramitePasos.grupo', 'grupo')
      .where('grupo.id in (:...idsGrupo)', { idsGrupo })
      .andWhere('tramiteCertificacion.estado in (:...estado)', {
        estado: [
          TramiteCertificacionEstado.ACTIVO,
          TramiteCertificacionEstado.RECHAZADO,
          TramiteCertificacionEstado.OBSERVADO,
        ],
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramitePasos.estado = :estadoPaso', {
        estadoPaso: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramitePasos.estadoBandeja = :estadoBandeja', {
        estadoBandeja: StatusBandejaTramitePaso.PARA,
      })
      .andWhere(obtenerCondicionEntidad(esUnidadCertificadora), { idEntidad })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'codigo':
        query.addOrderBy('tramiteCertificacion.codigo', sentido)
        break
      case 'tramite':
        query.addOrderBy('tramite.nombre', sentido)
        break
      case 'estado':
        query.addOrderBy('tramiteCertificacion.estado', sentido)
        break
      default:
        query.addOrderBy('tramiteCertificacion.fechaCreacion', 'DESC')
        break
    }

    query.andWhere(
      new Brackets((qb) => {
        if (solicitante) {
          qb.orWhere(
            "LOWER(CONCAT(persona.nombres, ' ', persona.primerApellido, ' ', persona.segundoApellido)) LIKE LOWER(:solicitante)",
            {
              solicitante: `%${solicitante.toLowerCase()}%`,
            }
          )
          qb.orWhere('LOWER(persona.nroDocumento) LIKE LOWER(:solicitante)', {
            solicitante: `%${solicitante.toLowerCase()}%`,
          })
        }
      })
    )

    if (desdeHasta) {
      const [desdeRaw, hastaRaw] = desdeHasta.split(' ')
      const desde = `${desdeRaw} 00:00:00`
      const hasta = `${hastaRaw} 23:59:59`
      query.andWhere(
        new Brackets((qb) => {
          qb.where('tramiteCertificacion.fechaCreacion >= :desde', {
            desde: desde,
          }).andWhere('tramiteCertificacion.fechaCreacion <= :hasta', {
            hasta: hasta,
          })
        })
      )
    }
    if (codigoTramite) {
      query.andWhere('tramiteCertificacion.codigo ILIKE (:codigo)', {
        codigo: `%${codigoTramite}%`,
      })
    }

    if (firma) {
      query.andWhere('tramitePasos.estadoEditable = :estadoEditable', {
        estadoEditable: EstadoCertificado.CERTIFICADO_GENERADO,
      })
    } else {
      query.andWhere('tramitePasos.estadoEditable != :estadoEditable', {
        estadoEditable: EstadoCertificado.CERTIFICADO_GENERADO,
      })
    }

    return await query.getManyAndCount()
  }

  async inactivarTramiteCertificacion(
    id: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .update(
        { id },
        {
          estado: TramiteCertificacionEstado.INACTIVO,
          usuarioModificacion: usuarioAuditoria,
        }
      )
  }

  async actualizarCamino(
    id: string,
    camino: CaminoTramiteCertificacion,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const query = transaccion ?? this.dataSource
    return await query.getRepository(TramiteCertificacion).update(
      { id },
      // En caso de rechazo se setea el id del usuario que esta rechazando el trámite
      {
        camino,
        usuarioModificacion: usuarioAuditoria,
        idUsuarioRechazo:
          camino === CaminoTramiteCertificacion.RECHAZADO
            ? usuarioAuditoria
            : undefined,
      }
    )
  }

  async totalCertificacionesEmitidas() {
    const query = this.dataSource
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .where('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.FINALIZADO,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramiteCertificacion.camino = :camino', {
        camino: CaminoTramiteCertificacion.NORMAL,
      })
    return await query.getCount()
  }

  async bandejaMisSolicitudesSolicitante(
    paginacionQueryDto: PaginacionTramiteDto,
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    const {
      limite,
      orden,
      saltar,
      codigoTramite,
      desdeHasta,
      idEntidad,
      idUnidad,
    } = paginacionQueryDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.flujo', 'flujo')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .leftJoinAndSelect('tramitePasoActual.nodo', 'nodo')
      .leftJoinAndSelect('flujo.tramite', 'tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierresDescendientes')
      .leftJoinAndSelect('cierresDescendientes.raiz', 'raiz')
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .where('tramiteCertificacion.idUsuarioSolicitante = :idUsuario', {
        idUsuario,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramiteCertificacion.estado <> :estado', {
        estado: TramiteCertificacionEstado.INACTIVO,
      })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      default:
        query.orderBy('tramiteCertificacion.fechaCreacion', 'DESC')
        break
    }

    if (idUnidad) {
      query.andWhere('entidad.id = :idUnidad', {
        idUnidad,
      })
    }

    if (idEntidad) {
      query.andWhere('cierresDescendientes.idAncestro = :idEntidad', {
        idEntidad: idEntidad,
      })
    }
    if (desdeHasta) {
      const desde = desdeHasta.split(' ')[0]
      const hasta = `${desdeHasta.split(' ')[1]} 23:59:59`
      query.andWhere(
        new Brackets((qb) => {
          qb.where('tramiteCertificacion.fechaCreacion >= :desde', {
            desde: desde,
          }).andWhere('tramiteCertificacion.fechaCreacion <= :hasta', {
            hasta: hasta,
          })
        })
      )
    }
    if (codigoTramite) {
      query.andWhere('tramiteCertificacion.codigo ILIKE (:codigo)', {
        codigo: `%${codigoTramite}%`,
      })
    }
    return await query.getManyAndCount()
  }

  async obtenerTramitesSolicitante(
    paginacionQueryDto: PaginacionTramiteDto,
    filtros: {
      idUsuario: string
      camino: CaminoTramiteCertificacion
      estados: string[]
    },
    transaccion?: EntityManager
  ) {
    const { idUsuario, camino, estados } = filtros
    const {
      limite,
      orden,
      saltar,
      desdeHasta,
      idEntidad,
      idUnidad,
      codigoTramite,
    } = paginacionQueryDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierresDescendientes')
      .leftJoinAndSelect('cierresDescendientes.raiz', 'raiz')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasos',
        'paso',
        'paso.estado = :estadoPaso',
        { estadoPaso: TramitePasoEstado.ACTIVO }
      )
      .select([
        'tramiteCertificacion.id',
        'tramiteCertificacion.codigo',
        'tramiteCertificacion.fechaCreacion',
        'tramiteCertificacion.camino',
        'tramiteCertificacion.idUsuarioSolicitante',
        'tramiteCertificacion.idTramiteRectificacion',
        'tramiteCertificacion.estado',
        'tramiteCertificacion.tipo',
        'tramitePasoActual.id',
        'tramitePasoActual.estadoEditable',
        'tramitePasoActual.estadoBandeja',
        'tramitePasoActual.estadoCustom',
        'tramitePasoActual.fechaCreacion',
        'tramitePasoActual.idUsuarioRol',
        'paso',
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'entidad.id',
        'entidad.nombre',
        'cierresDescendientes.id',
        'cierresDescendientes.idAncestro',
        'raiz.id',
        'raiz.nombre',
      ])
      .where('tramiteCertificacion.idUsuarioSolicitante = :idUsuario', {
        idUsuario,
      })
      .andWhere('tramiteCertificacion.camino = :camino', {
        camino,
      })
      .andWhere('tramiteCertificacion.estado IN (:...estados)', {
        estados,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      default:
        query.orderBy('tramiteCertificacion.fechaCreacion', 'DESC')
        break
    }

    if (idUnidad) {
      query.andWhere('entidad.id = :idUnidad', {
        idUnidad,
      })
    }

    if (idEntidad) {
      query.andWhere('cierresDescendientes.idAncestro = :idEntidad', {
        idEntidad: idEntidad,
      })
    }

    if (desdeHasta) {
      const [desdeRaw, hastaRaw] = desdeHasta.split(' ')
      const desde = `${desdeRaw} 00:00:00`
      const hasta = `${hastaRaw} 23:59:59`
      query.andWhere(
        new Brackets((qb) => {
          qb.where('tramiteCertificacion.fechaCreacion >= :desde', {
            desde: desde,
          }).andWhere('tramiteCertificacion.fechaCreacion <= :hasta', {
            hasta: hasta,
          })
        })
      )
    }

    if (codigoTramite) {
      query.andWhere('tramiteCertificacion.codigo ILIKE (:codigo)', {
        codigo: `%${codigoTramite}%`,
      })
    }

    return await query.getManyAndCount()
  }

  async obtenerTramitesOperador(
    paginacionQueryDto: PaginacionTramiteDto,
    idUsuarioRol: string,
    estadosPaso: (EstadoFormulario | EstadoCertificado)[],
    transaccion?: EntityManager
  ) {
    const { limite, orden, saltar, desdeHasta, codigoTramite, solicitante } =
      paginacionQueryDto

    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasos',
        'paso',
        'paso.estado = :estadoPaso',
        { estadoPaso: TramitePasoEstado.ACTIVO }
      )
      .select([
        'tramiteCertificacion.id',
        'tramiteCertificacion.codigo',
        'tramiteCertificacion.fechaCreacion',
        'tramiteCertificacion.camino',
        'tramiteCertificacion.estado',
        'tramiteCertificacion.tipo',
        'tramitePasoActual.id',
        'tramitePasoActual.estadoEditable',
        'tramitePasoActual.estadoBandeja',
        'tramitePasoActual.estadoCustom',
        'tramitePasoActual.fechaCreacion',
        'tramitePasoActual.idUsuarioRol',
        'paso',
        'tramite.id',
        'tramite.nombre',
        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.tipoDocumento',
      ])
      .where('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('paso.idUsuarioRol = :idUsuarioRol', { idUsuarioRol })
      .andWhere('paso.estadoEditable IN (:...estadosPaso)', { estadosPaso })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      default:
        query.orderBy('tramiteCertificacion.fechaCreacion', 'DESC')
        break
    }

    query.andWhere(
      new Brackets((qb) => {
        if (solicitante) {
          qb.orWhere(
            "LOWER(CONCAT(persona.nombres, ' ', persona.primerApellido, ' ', persona.segundoApellido)) LIKE LOWER(:solicitante)",
            {
              solicitante: `%${solicitante.toLowerCase()}%`,
            }
          )
          qb.orWhere('LOWER(persona.nroDocumento) LIKE LOWER(:solicitante)', {
            solicitante: `%${solicitante.toLowerCase()}%`,
          })
        }
      })
    )
    if (desdeHasta) {
      const [desdeRaw, hastaRaw] = desdeHasta.split(' ')
      const desde = `${desdeRaw} 00:00:00`
      const hasta = `${hastaRaw} 23:59:59`

      query.andWhere(
        new Brackets((qb) => {
          qb.where('tramiteCertificacion.fechaCreacion >= :desde', {
            desde,
          }).andWhere('tramiteCertificacion.fechaCreacion <= :hasta', {
            hasta,
          })
        })
      )
    }
    if (codigoTramite) {
      query.andWhere('tramiteCertificacion.codigo ILIKE (:codigo)', {
        codigo: `%${codigoTramite}%`,
      })
    }
    return await query.getManyAndCount()
  }

  async obtenerCantidadTramitesSolicitante(
    filtros: {
      idUsuario: string
      camino: CaminoTramiteCertificacion
      estados: string[]
    },
    transaccion?: EntityManager
  ) {
    const { idUsuario, camino, estados } = filtros

    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .where('tramiteCertificacion.idUsuarioSolicitante = :idUsuario', {
        idUsuario,
      })
      .andWhere('tramiteCertificacion.camino = :camino', {
        camino,
      })
      .andWhere('tramiteCertificacion.estado IN (:...estados)', {
        estados,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })

    return await query.getCount()
  }

  async obtenerCantidadTramitesOperador(
    idUsuarioRol: string,
    estadosPaso: EstadoFormulario[],
    transaccion?: EntityManager
  ) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .where((qb) => {
        const subQuery = qb
          .subQuery()
          .select('tramitePaso.idTramiteCertificacion')
          .from(TramitePaso, 'tramitePaso')
          .where('tramitePaso.idUsuarioRol = :idUsuarioRol', { idUsuarioRol })
          .andWhere('tramitePaso.estado = :estado', {
            estado: TramitePasoEstado.ACTIVO,
          })
          .andWhere('tramitePaso.estadoEditable IN (:...estadosPaso)', {
            estadosPaso,
          })
          .getQuery()

        return 'tramiteCertificacion.id IN ' + subQuery
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
    return await query.getCount()
  }

  async obtenerCantidadTramitesSinAsignacion(
    agenciaFilter: AgenciaFilterDto,
    firma: boolean,
    transaccion?: EntityManager
  ) {
    const { esUnidadCertificadora, idEntidad, idsGrupo } = agenciaFilter

    if (idsGrupo.length <= 0) return 0

    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramiteEntidades',
        'tramiteEntidad',
        'tramiteEntidad.estado = :estadoTramiteEntidad',
        { estadoTramiteEntidad: TramiteEntidadEstado.ACTIVO }
      )
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePasos')
      .leftJoinAndSelect('tramitePasos.grupo', 'grupo')
      .where('grupo.id in (:...idsGrupo)', { idsGrupo })
      .andWhere('tramiteCertificacion.estado in (:...estado)', {
        estado: [
          TramiteCertificacionEstado.ACTIVO,
          TramiteCertificacionEstado.RECHAZADO,
          TramiteCertificacionEstado.OBSERVADO,
        ],
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramitePasos.estado = :estadoPaso', {
        estadoPaso: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramitePasos.estadoBandeja = :estadoBandeja', {
        estadoBandeja: StatusBandejaTramitePaso.PARA,
      })
      .andWhere(obtenerCondicionEntidad(esUnidadCertificadora), { idEntidad })

    if (firma) {
      query.andWhere('tramitePasos.estadoEditable = :estadoEditable', {
        estadoEditable: EstadoCertificado.CERTIFICADO_GENERADO,
      })
    } else {
      query.andWhere('tramitePasos.estadoEditable != :estadoEditable', {
        estadoEditable: EstadoCertificado.CERTIFICADO_GENERADO,
      })
    }

    return await query.getCount()
  }

  async obtenerFallidosDeUnaEntidad(
    paginacionQueryDto: FiltroTramiteFallidoDto,
    agenciaFilter: Omit<AgenciaFilterDto, 'idsGrupo'>,
    transaccion?: EntityManager
  ) {
    const { limite, orden, saltar, solicitante, codigoTramite, desdeHasta } =
      paginacionQueryDto
    const { idEntidad, esUnidadCertificadora } = agenciaFilter
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramiteEntidades',
        'tramiteEntidad',
        'tramiteEntidad.estado = :estadoTramiteEntidad',
        { estadoTramiteEntidad: TramiteEntidadEstado.ACTIVO }
      )
      .where(`tramitePasoActual.estadoBandeja = :estadoPaso`, {
        estadoPaso: StatusBandejaTramitePaso.ERROR,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramiteCertificacion.estado != :estadoTC', {
        estadoTC: TramiteCertificacionEstado.INACTIVO,
      })
      .andWhere(obtenerCondicionEntidad(esUnidadCertificadora), { idEntidad })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      default:
        query.orderBy('tramiteCertificacion.fechaCreacion', 'DESC')
        break
    }

    query.andWhere(
      new Brackets((qb) => {
        if (solicitante) {
          qb.orWhere(
            "LOWER(CONCAT(persona.nombres, ' ', persona.primerApellido, ' ', persona.segundoApellido)) LIKE LOWER(:solicitante)",
            {
              solicitante: `%${solicitante.toLowerCase()}%`,
            }
          )
          qb.orWhere('LOWER(persona.nroDocumento) LIKE LOWER(:solicitante)', {
            solicitante: `%${solicitante.toLowerCase()}%`,
          })
        }
      })
    )

    if (desdeHasta) {
      const desde = desdeHasta.split(' ')[0]
      const hasta = `${desdeHasta.split(' ')[1]} 23:59:59` // Aseguramos el final del día
      query.andWhere(
        new Brackets((qb) => {
          qb.where('tramiteCertificacion.fechaCreacion >= :desde', {
            desde: desde,
          }).andWhere('tramiteCertificacion.fechaCreacion <= :hasta', {
            hasta: hasta,
          })
        })
      )
    }
    if (codigoTramite) {
      query.andWhere('tramiteCertificacion.codigo ILIKE (:codigo)', {
        codigo: `%${codigoTramite}%`,
      })
    }
    return await query.getManyAndCount()
  }

  async obtenerInfoInicial(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierresDescendientes')
      .select([
        'tramiteCertificacion.id',
        'tramiteCertificacion.idTramite',
        'tramiteCertificacion.idTramitePasoActual',
        'tramiteCertificacion.tipo',
        'tramite.id',
        'tramite.nombre',
        'tramite.idEntidad',
        'entidad.id',
        'entidad.nombre',
        'cierresDescendientes.id',
        'cierresDescendientes.idRaiz',
      ])
      .where({ id: idTramiteCertificacion })
      .getOne()
  }

  async obtenerPasosNodos(idTramiteCertificacion: string) {
    return await this.dataSource
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePasos')
      .leftJoinAndSelect('tramitePasos.nodo', 'nodo')
      .leftJoinAndMapOne(
        'nodo.formulario',
        Formulario,
        'formulario',
        'formulario.id = nodo.idRecurso'
      )
      .where({ id: idTramiteCertificacion })
      .orderBy('tramitePasos.fechaCreacion', Order.ASC)
      .getOne()
  }

  async obtenerTramiteCertificacionSeguimiento(
    filtroDto: FiltroTramiteSeguimientoDto,
    agenciaFilter: Omit<AgenciaFilterDto, 'idsGrupo'>,
    transaccion?: EntityManager
  ) {
    const {
      limite,
      orden,
      saltar,
      sentido,
      desdeHasta,
      codigoTramite,
      operador,
      solicitante,
      agencias,
    } = filtroDto

    const { esUnidadCertificadora, idEntidad } = agenciaFilter

    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramiteEntidades',
        'tramiteEntidad',
        'tramiteEntidad.estado = :estadoTramiteEntidad',
        { estadoTramiteEntidad: TramiteEntidadEstado.ACTIVO }
      )
      .leftJoinAndSelect('tramiteEntidad.entidad', 'agencia')
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePaso'
      )
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasos',
        'paso',
        'paso.estado = :estadoPaso',
        { estadoPaso: TramitePasoEstado.ACTIVO }
      )
      .leftJoinAndSelect('tramitePaso.grupo', 'grupo')
      .leftJoinAndSelect('tramitePaso.nodo', 'nodo')
      .leftJoinAndSelect('tramitePaso.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuarioOperador')
      .leftJoinAndSelect('usuarioOperador.persona', 'personaOperador')
      .select([
        'tramiteCertificacion.id',
        'tramiteCertificacion.estado',
        'tramiteCertificacion.numero',
        'tramiteCertificacion.codigo',
        'tramiteCertificacion.fechaCreacion',
        'tramiteCertificacion.idEntidadActual',
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.sigla',
        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.tipoDocumento',
        'tramitePaso.id',
        'tramitePaso.idGrupo',
        'tramitePaso.estadoEditable',
        'tramitePaso.estadoCustom',
        'grupo.esSolicitante',
        'grupo.nombre',
        'nodo.id',
        'nodo.nombre',
        'nodo.tipo',
        'usuarioRol.id',
        'usuarioOperador.id',
        'personaOperador.id',
        'personaOperador.nombres',
        'personaOperador.primerApellido',
        'personaOperador.segundoApellido',
        'personaOperador.nroDocumento',
        'personaOperador.tipoDocumento',
        'paso',
        'tramiteEntidad',
        'agencia.nombre',
      ])
      .where('tramiteCertificacion.estado != :estado', {
        estado: TramiteCertificacionEstado.INACTIVO,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .take(limite)
      .skip(saltar)

    if (esUnidadCertificadora && agencias) {
      query.andWhere('tramite.idEntidad = :idEntidad', { idEntidad })
    } else {
      query.andWhere(obtenerCondicionEntidad(esUnidadCertificadora), {
        idEntidad,
      })
    }

    switch (orden) {
      case 'numero':
        query.orderBy('tramiteCertificacion.numero', sentido)
        break
      case 'tramite':
        query.orderBy('tramite.nombre', sentido)
        break
      case 'estado':
        query.orderBy('tramiteCertificacion.estado', sentido)
        break
      default:
        query.orderBy('tramiteCertificacion.fechaCreacion', 'DESC')
        break
    }

    if (desdeHasta) {
      const desde = desdeHasta.split(' ')[0]
      const hasta = `${desdeHasta.split(' ')[1]} 23:59:59` // Aseguramos el final del día
      query.andWhere(
        new Brackets((qb) => {
          qb.where('tramiteCertificacion.fechaCreacion >= :desde', {
            desde: desde,
          }).andWhere('tramiteCertificacion.fechaCreacion <= :hasta', {
            hasta: hasta,
          })
        })
      )
    }

    if (codigoTramite) {
      query.andWhere('tramiteCertificacion.codigo ILIKE (:codigo)', {
        codigo: `%${codigoTramite}%`,
      })
    }

    query.andWhere(
      new Brackets((qb) => {
        if (operador) {
          qb.orWhere(
            "LOWER(CONCAT(personaOperador.nombres, ' ', personaOperador.primerApellido, ' ', personaOperador.segundoApellido)) LIKE LOWER(:operador)",
            {
              operador: `%${operador.toLowerCase()}%`,
            }
          )
          qb.orWhere(
            'LOWER(personaOperador.nroDocumento) LIKE LOWER(:operador)',
            {
              operador: `%${operador.toLowerCase()}%`,
            }
          )
        }

        if (solicitante) {
          qb.orWhere(
            "LOWER(CONCAT(persona.nombres, ' ', persona.primerApellido, ' ', persona.segundoApellido)) LIKE LOWER(:solicitante)",
            {
              solicitante: `%${solicitante.toLowerCase()}%`,
            }
          )
          qb.orWhere('LOWER(persona.nroDocumento) LIKE LOWER(:solicitante)', {
            solicitante: `%${solicitante.toLowerCase()}%`,
          })
        }
      })
    )
    return await query.getManyAndCount()
  }

  async obtenerTramiteCertificacionFirmar(
    idEntidad: string,
    filtroDto: FiltroTramiteSeguimientoDto,
    transaccion?: EntityManager
  ) {
    const {
      limite,
      orden,
      saltar,
      sentido,
      desdeHasta,
      codigoTramite,
      operador,
      solicitante,
    } = filtroDto

    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePaso'
      )
      .leftJoinAndSelect('tramitePaso.nodo', 'nodo')
      .select([
        'tramiteCertificacion.id',
        'tramiteCertificacion.estado',
        'tramiteCertificacion.numero',
        'tramiteCertificacion.codigo',
        'tramiteCertificacion.fechaCreacion',
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.sigla',
        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.tipoDocumento',
        'tramitePaso.id',
        'tramitePaso.idGrupo',
        'tramitePaso.estadoEditable',
        'tramitePaso.estadoCustom',
        'nodo.id',
        'nodo.nombre',
      ])
      .where('tramiteCertificacion.estado != :estado', {
        estado: TramiteCertificacionEstado.INACTIVO,
      })
      .andWhere('tramitePaso.estadoEditable = :estadoEditable', {
        estadoEditable: EstadoCertificado.PARA_FIRMA,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere(`tramiteCertificacion.entidadActual = :entidadActual`, {
        entidadActual: idEntidad, // TODO: Revisar que la entidad actual sea lo correcto
      })
      // .andWhere('tramite.idEntidad = :idEntidad', { idEntidad })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'numero':
        query.orderBy('tramiteCertificacion.numero', sentido)
        break
      case 'tramite':
        query.orderBy('tramite.nombre', sentido)
        break
      case 'estado':
        query.orderBy('tramiteCertificacion.estado', sentido)
        break
      default:
        query.orderBy('tramiteCertificacion.fechaCreacion', 'DESC')
        break
    }

    if (desdeHasta) {
      const desde = desdeHasta.split(' ')[0]
      const hasta = `${desdeHasta.split(' ')[1]} 23:59:59` // Aseguramos el final del día
      query.andWhere(
        new Brackets((qb) => {
          qb.where('tramiteCertificacion.fechaCreacion >= :desde', {
            desde: desde,
          }).andWhere('tramiteCertificacion.fechaCreacion <= :hasta', {
            hasta: hasta,
          })
        })
      )
    }

    if (codigoTramite) {
      query.andWhere('tramiteCertificacion.codigo ILIKE (:codigo)', {
        codigo: `%${codigoTramite}%`,
      })
    }

    query.andWhere(
      new Brackets((qb) => {
        if (operador) {
          qb.orWhere(
            "LOWER(CONCAT(personaOperador.nombres, ' ', personaOperador.primerApellido, ' ', personaOperador.segundoApellido)) LIKE LOWER(:operador)",
            {
              operador: `%${operador.toLowerCase()}%`,
            }
          )
          qb.orWhere(
            'LOWER(personaOperador.nroDocumento) LIKE LOWER(:operador)',
            {
              operador: `%${operador.toLowerCase()}%`,
            }
          )
        }

        if (solicitante) {
          qb.orWhere(
            "LOWER(CONCAT(persona.nombres, ' ', persona.primerApellido, ' ', persona.segundoApellido)) LIKE LOWER(:solicitante)",
            {
              solicitante: `%${solicitante.toLowerCase()}%`,
            }
          )
          qb.orWhere('LOWER(persona.nroDocumento) LIKE LOWER(:solicitante)', {
            solicitante: `%${solicitante.toLowerCase()}%`,
          })
        }
      })
    )
    return await query.getManyAndCount()
  }

  async obtenerTramitesIOP(transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .where('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.ACTIVO,
      })
      .andWhere(`tramitePasoActual.estado = :estado`, {
        estadoPaso: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramitePasoActual.estadoEditable = :estadoEditable', {
        estadoEditable: EstadoIop.SERVICIO_NO_DISPONIBLE,
      })
      .getMany()
  }

  async obtenerTramitesPendientesNotificacion(transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect(
        'tramiteCertificacion.tramitePasoActual',
        'tramitePasoActual'
      )
      .leftJoinAndSelect('tramitePasoActual.notificacion', 'notificacion')
      .where('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.ACTIVO,
      })
      .andWhere(`tramitePasoActual.estado = :estado`, {
        estadoPaso: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramitePasoActual.estadoEditable = :estadoEditable', {
        estadoEditable: EstadoIop.PETICION_NOTIFICACION,
      })
      .getMany()
  }

  async obtenerFrecuenciasConcluidosPorIntervalo(
    idEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ): Promise<{ fechas: string[]; cantidad: number[] }> {
    const resultados = await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .select('DATE(tramiteCertificacion.fechaCreacion)', 'fecha')
      .addSelect('COUNT(*)', 'cantidad')
      .where('tramite.idEntidad IN (:...idEntidades)', { idEntidades })
      .andWhere('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.FINALIZADO,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', { fechaFin })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .groupBy('fecha')
      .orderBy('fecha', 'ASC')
      .getRawMany()

    const fechas = resultados.map((r) => r.fecha)
    const cantidad = resultados.map((r) => parseInt(r.cantidad, 10))

    return { fechas, cantidad }
  }

  async obtenerFrecuenciasSolicitudesPorIntervalo(
    idEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ): Promise<{ fechas: string[]; solicitudes: number[] }> {
    const resultados = await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .leftJoinAndSelect('tramitePaso.grupo', 'grupo')
      .select('DATE(tramiteCertificacion.fechaCreacion)', 'fecha')
      .addSelect('COUNT(*)', 'solicitudes')
      .where('tramite.idEntidad IN (:...idEntidades)', { idEntidades })
      .andWhere('grupo.esSolicitante IS NULL and grupo.id IS NOT NULL')
      .andWhere('tramitePaso.estado = :estadoTP', {
        estadoTP: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramiteCertificacion.estado in (:...estado)', {
        estado: [
          TramiteCertificacionEstado.ACTIVO,
          TramiteCertificacionEstado.FINALIZADO,
          TramiteCertificacionEstado.RECHAZADO,
        ],
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', { fechaFin })
      .groupBy('fecha')
      .orderBy('fecha', 'ASC')
      .getRawMany()

    const fechas = resultados.map((r) => r.fecha)
    const solicitudes = resultados.map((r) => parseInt(r.solicitudes, 10))

    return { fechas, solicitudes }
  }

  async obtenerFrecuenciasDeFallasPorIntervalo(
    idEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ): Promise<{ fechas: string[]; fallas: number[] }> {
    const resultados = await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .select('DATE(tramiteCertificacion.fechaCreacion)', 'fecha')
      .addSelect('COUNT(*)', 'fallas')
      .where('tramite.idEntidad IN (:...idEntidades)', { idEntidades })
      .andWhere('tramitePaso.estadoBandeja = :estadoBandeja', {
        estadoBandeja: StatusBandejaTramitePaso.ERROR,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', { fechaFin })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .groupBy('fecha')
      .orderBy('fecha', 'ASC')
      .getRawMany()

    const fechas = resultados.map((r) => r.fecha)
    const fallas = resultados.map((r) => parseInt(r.fallas, 10))

    return { fechas, fallas }
  }

  async obtenerPopularesPorIntervalo(
    idEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ) {
    return (await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .select('tramite.nombre', 'nombre')
      .addSelect('COUNT(*)', 'cantidad')
      .where('tramite.idEntidad IN (:...idEntidades)', { idEntidades })
      .andWhere('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.FINALIZADO,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .groupBy('nombre')
      .orderBy('cantidad', 'DESC')
      .getRawMany()) as Populares[]
  }

  async contarTramitesAtendidosPorEntidadOperador(
    idsEntidades: string[],
    idUsuario: string,
    idUsuarioRol: string,
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramitePaso.usuarioModificacion = :idUsuario', { idUsuario })
      .andWhere('tramitePaso.idUsuarioRol = :idUsuarioRol', {
        idUsuarioRol,
      })
      .andWhere('tramitePaso.estado != :estado', {
        estado: TramitePasoEstado.INACTIVO,
      })
      .andWhere('tramitePaso.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramitePaso.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .getCount()
  }

  async contarTramitesAtendidosPorEntidadSupervisor(
    idsEntidades: string[],
    idUsuario: string,
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ) {
    const accionesTramitePaso = Object.values(AccionTramitePaso)

    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramitePaso.usuarioModificacion = :idUsuario', { idUsuario })
      .andWhere(
        new Brackets((qb) => {
          qb.where('tramitePaso.accion IN (:...acciones)', {
            acciones: accionesTramitePaso,
          }).orWhere('tramitePaso.esReintento = :esReintento', {
            esReintento: true,
          })
        })
      )
      .andWhere('tramitePaso.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramitePaso.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .getCount()
  }

  async contarTramitesFallidosPorEntidades(
    idsEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .select('tramite.nombre', 'nombreTramite')
      .addSelect('COUNT(DISTINCT tramiteCertificacion.id)', 'cantidadFallidos')
      .groupBy('tramite.nombre')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramitePaso.estadoBandeja = :estado', {
        estado: StatusBandejaTramitePaso.ERROR,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramitePaso.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramitePaso.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .getCount()
  }

  async contarTramitesConcluidosPorEntidades(
    idsEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    idUsuarioRol?: string,
    transaccion?: EntityManager
  ) {
    const caminosConcluidos = [
      CaminoTramiteCertificacion.NORMAL,
      CaminoTramiteCertificacion.OBSERVADO,
    ]

    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.FINALIZADO,
      })
      .andWhere('tramitePaso.estado = :estadoTP', {
        estadoTP: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramiteCertificacion.camino IN (:...caminos)', {
        caminos: caminosConcluidos,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', {
        fechaFin,
      })

    if (idUsuarioRol) {
      query.andWhere('tramitePaso.idUsuarioRol = :idUsuarioRol', {
        idUsuarioRol,
      })
    }

    return await query.getCount()
  }

  async contarTramitesRechazadosPorEntidades(
    idsEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager,
    idUsuarioRol?: string
  ) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .select('tramite.nombre', 'nombreTramite')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.FINALIZADO,
      })
      .andWhere('tramiteCertificacion.camino = :camino', {
        camino: CaminoTramiteCertificacion.RECHAZADO,
      })
      .andWhere('tramitePaso.estado = :estadoTP', {
        estadoTP: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })

    if (idUsuarioRol) {
      query.andWhere('tramitePaso.idUsuarioRol = :idUsuarioRol', {
        idUsuarioRol,
      })
    }

    return await query.getCount()
  }

  async contarTramitesEnCursoPorEntidades(
    idsEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    idUsuarioRol?: string,
    transaccion?: EntityManager
  ) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .select('tramite.nombre', 'nombreTramite')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramiteCertificacion.estado != :estado', {
        estado: TramiteCertificacionEstado.FINALIZADO,
      })
      .andWhere('tramitePaso.estado = :estadoTP', {
        estadoTP: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })

    if (idUsuarioRol) {
      query.andWhere('tramitePaso.idUsuarioRol = :idUsuarioRol', {
        idUsuarioRol,
      })
      query.andWhere('tramitePaso.estadoBandeja = :estadoBandeja', {
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
      })
    }

    return await query.getCount()
  }

  async contarTramitesParaFirmaPorEntidades(
    idsEntidades: string[],
    idUsuarioRol: string,
    transaccion?: EntityManager
  ) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .select('tramiteCertificacion.id')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramiteCertificacion.estado = :estado', {
        estado: TramiteCertificacionEstado.ACTIVO,
      })
      .andWhere('tramitePaso.estado = :estadoTP', {
        estadoTP: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramitePaso.estadoEditable = :estadoEditable', {
        estadoEditable: EstadoCertificado.PARA_FIRMA,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramitePaso.idUsuarioRol = :idUsuarioRol', {
        idUsuarioRol,
      })
      .andWhere('tramitePaso.estadoBandeja = :estadoBandeja', {
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
      })

    return await query.getCount()
  }

  async contarTramitesLiberadosPorEntidades(
    idsEntidades: string[],
    usuarioAuditoria: string,
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ) {
    const res = await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoin('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .leftJoin('tramiteCertificacion.tramite', 'tramite')
      .select('COUNT(*)', 'count')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramitePaso.estado = :estadoTP', {
        estadoTP: TramitePasoEstado.INACTIVO,
      })
      .andWhere('tramitePaso.estadoEditable = :estadoEditable', {
        estadoEditable: 'LIBERADO',
      })
      .andWhere('tramitePaso.usuarioModificacion = :usuarioAuditoria', {
        usuarioAuditoria,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .getRawOne()

    return res.count as number
  }

  async contarTramitesTotalesPorEntidades(
    idsEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ) {
    const res = await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoin('tramiteCertificacion.tramite', 'tramite')
      .select('COUNT(*)', 'count')
      .where('tramite.idEntidad IN (:...idsEntidades)', { idsEntidades })
      .andWhere('tramiteCertificacion.estado != :estadoTC', {
        estadoTC: TramiteCertificacionEstado.INACTIVO,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .getRawOne()

    return res.count as number
  }

  async obtenerGruposTramitesYFallas(
    idEntidades: string[],
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ): Promise<{ nombre: string; cantidad: number }[]> {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .select('tramite.nombre as nombre')
      .addSelect('COUNT(*)', 'cantidad')
      .where('tramite.idEntidad IN (:...idEntidades)', { idEntidades })
      .andWhere('tramitePaso.estadoBandeja = :estadoBandeja', {
        estadoBandeja: StatusBandejaTramitePaso.ERROR,
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .groupBy('tramite.nombre')
      .getRawMany()
  }

  async obtenerGruposTramitesYSolicitudes(
    idEntidades: string[],
    idUsuarioRol: string,
    fechaInicio: Date,
    fechaFin: Date,
    transaccion?: EntityManager
  ): Promise<{ nombre: string; cantidad: number }[]> {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePaso')
      .leftJoinAndSelect('tramitePaso.grupo', 'grupo')
      .leftJoinAndSelect('tramiteCertificacion.tramite', 'tramite')
      .select('tramite.nombre as nombre')
      .addSelect('COUNT(*)', 'cantidad')
      .where('tramite.idEntidad IN (:...idEntidades)', { idEntidades })
      .andWhere('grupo.esSolicitante IS NULL and grupo.id IS NOT NULL')
      .andWhere('tramiteCertificacion.estado in (:...estado)', {
        estado: [
          TramiteCertificacionEstado.ACTIVO,
          TramiteCertificacionEstado.FINALIZADO,
          TramiteCertificacionEstado.RECHAZADO,
        ],
      })
      .andWhere('tramiteCertificacion.tipo =:tipo', {
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      .andWhere('tramitePaso.estado = :estadoTP', {
        estadoTP: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramiteCertificacion.fechaCreacion >= :fechaInicio', {
        fechaInicio,
      })
      .andWhere('tramiteCertificacion.fechaCreacion <= :fechaFin', {
        fechaFin,
      })
      .groupBy('tramite.nombre')
      .getRawMany()
  }

  async obtenerArchivosPorTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .leftJoinAndSelect('tramiteCertificacion.tramitePasos', 'tramitePasos')
      .leftJoinAndSelect('tramitePasos.tramiteArchivos', 'tramiteArchivos')
      .where('tramiteCertificacion.id = :idTramiteCertificacion', {
        idTramiteCertificacion,
      })
      .andWhere('tramiteCertificacion.estado IN (:...estado)', {
        estado: [TramiteCertificacionEstado.FINALIZADO],
      })
      .andWhere('tramitePasos.estado = :estadoPaso', {
        estadoPaso: TramitePasoEstado.ACTIVO,
      })
      .andWhere('tramiteArchivos.estado = :estadoArchivo', {
        estadoArchivo: TramiteArchivoEstado.ACTIVO,
      })
      .andWhere('tramiteArchivos.tipo IN (:...tipos)', {
        tipos: [TipoTramiteArchivoEnum.CERTIFICADO],
      })
      .getOne()
  }

  async buscarRectificadoPorIdTramite(
    idTramiteRectificacion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteCertificacion)
      .createQueryBuilder('tramiteCertificacion')
      .andWhere(
        'tramiteCertificacion.idTramiteRectificacion = :idTramiteRectificacion',
        { idTramiteRectificacion }
      )
      .andWhere('tramiteCertificacion.estado IN (:...estado)', {
        estado: [
          TramiteCertificacionEstado.ACTIVO,
          TramiteCertificacionEstado.FINALIZADO,
          TramiteCertificacionEstado.RECHAZADO,
          TramiteCertificacionEstado.OBSERVADO,
          TramiteCertificacionEstado.BORRADOR,
        ],
      })
      .getMany()
  }
}
