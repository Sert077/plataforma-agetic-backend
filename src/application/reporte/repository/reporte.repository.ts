import { Injectable } from '@nestjs/common'
import {
  Brackets,
  DataSource,
  EntityManager,
  SelectQueryBuilder,
} from 'typeorm'
import { ReporteView } from '../view/reporte.entity'
import { LoggerService } from '@/core/logger'
import { ReporteDto } from '../dto/reporte.dto'
import { EstadoGeneralEnum, REPORTE_TODOS } from '../constant'
import { TramiteCertificacionEstado } from '@/application/tramite/constants'
import { StatusBandejaTramitePaso } from '@/common/constants'
import { FlujoTipo, NodoTipo } from '@/application/flujo/constant'
import { formatearMes } from '../util/formatear-duracion'

@Injectable()
export class ReporteRepository {
  private readonly logger = LoggerService.getInstance()

  constructor(private dataSource: DataSource) {}

  async tramitesUnicosFiltro(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const baseQuery = await (transaccion ?? this.dataSource)
      .getRepository(ReporteView)
      .createQueryBuilder('reporte')

    await this.filtrosToQuery(baseQuery, reporteDto)

    baseQuery.select([
      'reporte.id_tramite_certificacion as idTramiteCertificacion',
      'reporte.codigo_tramite_certificacion as codigoTramiteCertificacion',
      'reporte.id_solicitante as idSolicitante',
      'reporte.nombre_solicitante as nombreSolicitante',
      'reporte.id_tramite as idTramite',
      'reporte.nombre_tramite as nombreTramite',
      'reporte.id_entidad as idEntidad',
      'reporte.nombre_entidad as nombreEntidad',
      'reporte.id_unidad as idUnidad',
      'reporte.nombre_unidad as nombreUnidad',
      'reporte.id_agencia as idAgencia',
      'reporte.nombre_agencia as nombreAgencia',
      'reporte.id_usuario_paso as idUsuarioPaso',
      'reporte.nombre_usuario_paso as nombreUsuarioPaso',
      'reporte.es_solicitante_usuario_paso as esSolicitanteUsuarioPaso',
      'reporte.fecha_inicio_atencion as fechaInicioAtencion',
      'reporte.fecha_conclusion_atencion as fechaConclusionAtencion',
      'reporte.estado_bandeja_paso as estadoBandejaPaso',
      'reporte.estado_editable_paso as estadoEditablePaso',
      'reporte.estado_general as estadoGeneral',
      'reporte.fecha_creacion as fechaCreacion',
      'reporte.fecha_conclusion as fechaConclusion',
      'reporte.tipo_gestion as tipoGestion',
      'reporte.es_paso_actual as esPasoActual',
      'reporte.tipo_paso as tipoPaso',
      'reporte.fecha_refresco as fechaRefresco',
    ])

    return await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select(`DISTINCT ON (reporte.idTramiteCertificacion) *`)
      .from(`(${baseQuery.getQuery()})`, 'reporte')
      .setParameters(baseQuery.getParameters())
  }

  async obtenerTotalTramites(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ): Promise<any> {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)
    const query = (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'cantidad')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())

    const result = await query.getRawOne()
    return Number(result?.cantidad ?? 0)
  }

  async obtenerTiempoPromedioConclusion(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)
    const query = (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select(
        'AVG(EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion)) as promedio'
      )
      .andWhere('reporte.fechaConclusion IS NOT NULL')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())

    const result = await query.getRawOne()
    return Number(result.promedio) ?? 0
  }

  async contarFinalizados(reporteDto: ReporteDto, transaccion?: EntityManager) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)
    const query = (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*) as cantidad')
      .where('reporte.estadoGeneral = :estadoFin', {
        estadoFin: TramiteCertificacionEstado.FINALIZADO,
      })
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())

    const result = await query.getRawOne()
    return Number(result.cantidad) ?? 0
  }

  async refrescarVista() {
    const queryRunner = this.dataSource.createQueryRunner()
    await queryRunner.connect()
    try {
      await queryRunner.query('REFRESH MATERIALIZED VIEW tramites.reportes')
      this.logger.info('Éxito al refrescar vista materializada')
    } catch (error) {
      this.logger.error('Error al refrescar vista materializada', error)
      throw error
    } finally {
      await queryRunner.release()
    }
  }

  // PLATAFORMA
  async obtenerCantidadPorEstadoYTipo(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)

    const { total } = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .getRawOne()

    const query = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('reporte.estadoGeneral', 'estadoGeneral')
      .addSelect('COUNT(*)', 'totalTramites')
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END)`,
        'tramitesAsistidos'
      )
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END)`,
        'tramitesDigitales'
      )
      .addSelect(
        `ROUND(100.0 * SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END) / COUNT(*), 1)`,
        'porcentajeTramitesDigitales'
      )
      .addSelect(
        `ROUND(100.0 * SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END) / COUNT(*), 1)`,
        'porcentajeTramitesAsistidos'
      )
      .addSelect(
        `ROUND(100.0 * COUNT(*) / ${total}, 1)`,
        'porcentajeSobreTotalEstado'
      )
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .groupBy('reporte.estadoGeneral')

    return await query.getRawMany()
  }

  runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async obtenerEstadisticasPorEntidad(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)

    const { total } = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .getRawOne()

    const query = (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .addSelect(
        `COUNT(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 END)`,
        'asistidos'
      )
      .addSelect(
        `COUNT(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 END)`,
        'digitales'
      )
      .addSelect(
        `COUNT(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' and reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' THEN 1 END)`,
        'asistidosConcluidos'
      )
      .addSelect(
        `COUNT(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' and reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' THEN 1 END)`,
        'digitalesConcluidos'
      )
      .addSelect(
        `AVG(CASE WHEN reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' THEN EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion) END)`,
        'tiempoPromConclusion'
      )
      .addSelect(
        `AVG(CASE WHEN reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' and reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion) ELSE 0 END )`,
        'tiempoPromConclusionAsistido'
      )
      .addSelect(
        `AVG(CASE WHEN reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' and reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion) END)`,
        'tiempoPromConclusionDigital'
      )
      .addSelect('reporte.nombreEntidad', 'nombreEntidad')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .groupBy('reporte.idEntidad')
      .addGroupBy('reporte.nombreEntidad')

    const datos = await query.getRawMany()
    return { datos, total: total }
  }

  // ENTIDAD
  async obtenerCantidadPorUnidadYTipo(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)

    const { total } = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .getRawOne()

    const query = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('reporte.idUnidad', 'idUnidad')
      .addSelect('reporte.nombreUnidad', 'nombreUnidad')
      .addSelect('COUNT(*)', 'totalTramites')
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END)`,
        'tramitesAsistidos'
      )
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END)`,
        'tramitesDigitales'
      )
      .addSelect(
        `ROUND(100.0 * SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END) / COUNT(*), 1)`,
        'porcentajeTramitesDigitales'
      )
      .addSelect(
        `ROUND(100.0 * SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END) / COUNT(*), 1)`,
        'porcentajeTramitesAsistidos'
      )
      .addSelect(
        `ROUND(100.0 * COUNT(*) / ${total}, 1)`,
        'porcentajeSobreTotalUnidad'
      )
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .groupBy('reporte.idUnidad')
      .addGroupBy('reporte.nombreUnidad')

    return await query.getRawMany()
  }

  async obtenerEstadisticasPorUnidad(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)

    const { total } = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .getRawOne()

    const query = (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .addSelect(
        `COUNT(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 END)`,
        'asistidos'
      )
      .addSelect(
        `COUNT(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 END)`,
        'digitales'
      )
      .addSelect(
        `COUNT(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' and reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' THEN 1 END)`,
        'asistidosConcluidos'
      )
      .addSelect(
        `COUNT(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' and reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' THEN 1 END)`,
        'digitalesConcluidos'
      )
      .addSelect(
        `AVG(CASE WHEN reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' THEN EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion) ELSE 0 END)`,
        'tiempoPromConclusion'
      )
      .addSelect('reporte.nombreUnidad', 'nombreUnidad')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .groupBy('reporte.idUnidad')
      .addGroupBy('reporte.nombreUnidad')

    return { consulta: await query.getRawMany(), total: total }
  }

  // UNIDAD
  async obtenerCantidadPorAgenciaUnidadYTipo(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)

    const { total } = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'total')
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .getRawOne()

    const query = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('reporte.idAgencia', 'idAgencia')
      .addSelect('reporte.nombreAgencia', 'nombreAgencia')
      .addSelect('COUNT(*)', 'totalTramites')
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END)`,
        'tramitesAsistidos'
      )
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END)`,
        'tramitesDigitales'
      )
      .addSelect(
        `ROUND(100.0 * SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END) / COUNT(*), 1)`,
        'porcentajeTramitesDigitales'
      )
      .addSelect(
        `ROUND(100.0 * SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END) / COUNT(*), 1)`,
        'porcentajeTramitesAsistidos'
      )
      .addSelect(
        `ROUND(100.0 * COUNT(*) / ${total}, 1)`,
        'porcentajeSobreTotalAgencia'
      )
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .groupBy('reporte.idAgencia')
      .addGroupBy('reporte.nombreAgencia')

    return await query.getRawMany()
  }

  async obtenerFechaRefresco(transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(ReporteView)
      .createQueryBuilder('reporte')
      .select('reporte.fechaRefresco')
      .take(1)
      .getOne()
  }

  async rendimientoOperadorPorUnidadAgencia(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const query = await (transaccion ?? this.dataSource)
      .getRepository(ReporteView)
      .createQueryBuilder('reporte')

    // Para que los trámites de un operador se cuente por agencia de atención
    if (!reporteDto.agencias?.includes(REPORTE_TODOS)) {
      query.andWhere('reporte.idAgenciaAtencion IN (:...ag)', {
        ag: reporteDto.agencias,
      })
      reporteDto.agencias = undefined
    }

    await this.filtrosToQuery(query, reporteDto)

    query
      .select('COUNT(*)', 'asignados')
      .addSelect('reporte.nombreUsuarioPaso', 'nombreUsuarioPaso')
      .addSelect(
        `COUNT(CASE WHEN reporte.estadoBandejaPaso = '${StatusBandejaTramitePaso.CONCLUIDO}' THEN 1 END)`,
        'concluidos'
      )
      .addSelect(
        `AVG(EXTRACT(EPOCH FROM reporte.fechaConclusionAtencion - reporte.fechaInicioAtencion))`,
        'tiempoPromedio'
      )
      .andWhere('reporte.tipoPaso IN(:...tipoPaso)', {
        tipoPaso: [NodoTipo.CERTIFICADO, NodoTipo.FORM],
      })
      .andWhere('reporte.idUsuarioPaso IS NOT NULL')
      .andWhere(
        'reporte.esSolicitanteUsuarioPaso = :esSolicitanteUsuarioPaso',
        { esSolicitanteUsuarioPaso: false }
      )
      .groupBy('reporte.idUsuarioPaso')
      .addGroupBy('reporte.nombreUsuarioPaso')

    return await query.getRawMany()
  }

  async tendenciasTemporales(
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)

    const query = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('COUNT(*)', 'totalCreados')
      .addSelect("TO_CHAR(reporte.fechaCreacion, 'YYYY-MM')", 'mes')
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END)`,
        'digitalesCreados'
      )
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END)`,
        'asistidosCreados'
      )
      .addSelect(
        `SUM(CASE WHEN reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}' THEN 1 ELSE 0 END)`,
        'totalConcluidos'
      )
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .groupBy('mes')
      .orderBy('mes', 'ASC')

    const resultados = await query.getRawMany()

    return resultados.map((row) => ({
      ...row,
      mes: formatearMes(row.mes),
    }))
  }

  private filtrosToQuery(
    query: SelectQueryBuilder<ReporteView>,
    reporteDto: ReporteDto
  ) {
    const {
      fechaDesde,
      fechaHasta,
      entidades,
      tramites,
      unidades,
      agencias,
      estados,
      tipoGestion,
      operadores,
    } = reporteDto

    // buscar entre estas fechas -  fechaCreacion
    if (fechaDesde && fechaHasta)
      query.andWhere(
        'reporte.fechaCreacion BETWEEN :fechaDesde AND :fechaHasta',
        {
          fechaDesde: `${fechaDesde} 00:00:00`,
          fechaHasta: `${fechaHasta} 23:59:59`,
        }
      )

    // filtra todas las entidades
    if (entidades && !entidades.includes(REPORTE_TODOS))
      query.andWhere('reporte.idEntidad IN (:...entidades)', { entidades })

    // filtra todas las unidades
    if (unidades && !unidades.includes(REPORTE_TODOS))
      query.andWhere('reporte.idUnidad IN (:...unidades)', { unidades })

    // filtra todas las agencias
    if (agencias && !agencias.includes(REPORTE_TODOS))
      query.andWhere('reporte.idAgencia IN (:...agencias)', { agencias })

    // filtra todos los tramites de las entidades
    if (tramites && !tramites.includes(REPORTE_TODOS))
      query.andWhere('reporte.idTramite IN (:...tramites)', { tramites })

    // filtra estados de reporte
    if (estados && !estados.includes(REPORTE_TODOS as EstadoGeneralEnum)) {
      let estadosFil: string[] = []
      if (estados.includes(EstadoGeneralEnum.PENDIENTE))
        estadosFil = [
          TramiteCertificacionEstado.ACTIVO,
          TramiteCertificacionEstado.BORRADOR,
        ]
      else estadosFil = estados
      query.andWhere('reporte.estadoGeneral IN (:...estadosFil)', {
        estadosFil,
      })
    }

    if (tipoGestion && tipoGestion !== REPORTE_TODOS)
      query.andWhere('reporte.tipoGestion = :tipoGestion', { tipoGestion })

    if (operadores && !operadores.includes(REPORTE_TODOS)) {
      query.andWhere(
        `reporte.idUsuarioPaso IN (:...operadores) AND reporte.esSolicitanteUsuarioPaso = false`,
        { operadores }
      )
    }
  }

  async analisisTiposTramite(
    reporteDto: ReporteDto,
    limit: number,
    transaccion?: EntityManager
  ) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)
    const reporteFinalizado = `reporte.estadoGeneral = '${TramiteCertificacionEstado.FINALIZADO}'`

    const query = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select('reporte.nombreTramite', 'nombreTramite')
      .addSelect('COUNT(*)', 'totalTramites')
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END)`,
        'tramitesAsistidos'
      )
      .addSelect(
        `SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END)`,
        'tramitesDigitales'
      )
      .addSelect(
        `AVG(CASE WHEN ${reporteFinalizado} and reporte.tipoGestion='${FlujoTipo.ASISTIDO}' THEN EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion) ELSE 0 END)`,
        'tiempoPromConclusionAsistido'
      )
      .addSelect(
        `ROUND(100.0 * SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.ASISTIDO}' THEN 1 ELSE 0 END) / COUNT(*), 1)`,
        'porcentajeTramitesAsistidos'
      )
      .addSelect(
        `AVG(CASE WHEN ${reporteFinalizado} and reporte.tipoGestion='${FlujoTipo.DIGITAL}' THEN EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion) ELSE 0 END)`,
        'tiempoPromConclusionDigital'
      )
      .addSelect(
        `ROUND(100.0 * SUM(CASE WHEN reporte.tipoGestion = '${FlujoTipo.DIGITAL}' THEN 1 ELSE 0 END) / COUNT(*), 1)`,
        'porcentajeTramitesDigitales'
      )
      .addSelect(
        `AVG(CASE WHEN ${reporteFinalizado} THEN EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion) END)`,
        'tiempoPromConclusion'
      )
      .addSelect(
        `SUM(CASE WHEN ${reporteFinalizado} THEN 1 ELSE 0 END)`,
        'tramitesConcluidos'
      )
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())
      .groupBy('reporte.nombreTramite')
      .orderBy('COUNT(*)', 'DESC')
      .limit(limit)

    return query.getRawMany()
  }

  async detalleTramites(reporteDto: ReporteDto, transaccion?: EntityManager) {
    const subquery = await this.tramitesUnicosFiltro(reporteDto, transaccion)

    const query = await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .select(
        'reporte.codigoTramiteCertificacion',
        'codigoTramiteCertificacion'
      )
      .addSelect('reporte.nombreSolicitante', 'nombreSolicitante')
      .addSelect('reporte.nombreTramite', 'nombreTramite')
      .addSelect('reporte.nombreAgencia', 'nombreAgencia')
      .addSelect('reporte.nombreUsuarioPaso', 'nombreUsuarioPaso')
      .addSelect('reporte.nombreUsuarioPaso', 'nombreUsuarioPaso')
      .addSelect('reporte.estadoEditablePaso', 'estadoEditablePaso')
      .addSelect('reporte.estadoGeneral', 'estadoGeneral')
      .addSelect('reporte.tipoGestion', 'tipoGestion')
      .addSelect('reporte.fechaCreacion', 'fechaCreacion')
      .addSelect('reporte.fechaConclusion', 'fechaConclusion')
      .addSelect(
        `CASE WHEN reporte.estadoGeneral IN ('${TramiteCertificacionEstado.FINALIZADO}','${TramiteCertificacionEstado.ANULADO}') THEN EXTRACT(EPOCH FROM reporte.fechaConclusion - reporte.fechaCreacion) ELSE NULL END`,
        'tiempoConclusion'
      )
      .andWhere(
        new Brackets((qb) => {
          qb.where('reporte.esSolicitanteUsuarioPaso IS NULL').orWhere(
            'reporte.esSolicitanteUsuarioPaso = :esSolicitanteUsuarioPaso',
            { esSolicitanteUsuarioPaso: false }
          )
        })
      )
      .from(`(${subquery.getQuery()})`, 'reporte')
      .setParameters(subquery.getParameters())

    return query.getRawMany()
  }
}
