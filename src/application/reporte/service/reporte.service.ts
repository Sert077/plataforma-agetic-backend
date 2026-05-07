import { BaseService } from '@/common/base'
import { SesionDto } from '@/common/dto/sesion.dto'
import { BadRequestException, Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { ReporteDto } from '../dto/reporte.dto'
import { ReporteFactory } from '../strategy/reporte.factory'
import { DatosResponseType } from '../constant'
import { RolEnum } from '@/core/authorization/rol.enum'
import { ReporteRepository } from '../repository/reporte.repository'
import { Process, Processor } from '@nestjs/bull'
import { unparse } from 'papaparse'
import dayjs from 'dayjs'

@Injectable()
@Processor(`${process.env.CRON_QUEUE}`)
export class ReporteService extends BaseService {
  constructor(
    private readonly reporteFactory: ReporteFactory,
    private readonly reporteRepository: ReporteRepository
  ) {
    super()
  }

  async obtenerReporte(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ): Promise<DatosResponseType> {
    const { fechaDesde, fechaHasta } = reporteDto
    if (dayjs(fechaDesde).isAfter(dayjs(fechaHasta)))
      throw new BadRequestException(
        'La fecha desde no puede ser mayor que la fecha hasta'
      )

    const reporteStrategy = this.reporteFactory.obtenerEstrategiaReporte(
      sesionDto.nombreRol as RolEnum
    )

    await reporteStrategy.validarReporte(sesionDto, reporteDto, transaccion)

    return {
      primeraSeccion: await reporteStrategy.obtenerPrimeraSeccion(
        sesionDto,
        reporteDto,
        transaccion
      ),
      segundaSeccion: await reporteStrategy.obtenerSegundaSeccion(
        sesionDto,
        reporteDto,
        transaccion
      ),
      terceraSeccion: await reporteStrategy.obtenerTerceraSeccion(
        sesionDto,
        reporteDto,
        transaccion
      ),
      cuartaSeccion: await reporteStrategy.obtenerCuartaSeccion(
        sesionDto,
        reporteDto,
        transaccion
      ),
      quintaSeccion: await reporteStrategy.obtenerQuintaSeccion(
        sesionDto,
        reporteDto,
        transaccion
      ),
    }
  }

  async obtenerFechaRefresco(transaccion?: EntityManager) {
    const fechaRefresco =
      await this.reporteRepository.obtenerFechaRefresco(transaccion)
    if (!fechaRefresco) return { fechaRefresco: null }
    return { fechaRefresco: fechaRefresco.fechaRefresco }
  }

  @Process(`${process.env.CRON_REFRESH_VIEW_NAME}`)
  async refreshView() {
    this.logger.info(['------ Refrescando vista materializada con cron ------'])
    await this.reporteRepository.refrescarVista()
  }

  async reporteCsv(sesionDto: SesionDto, reporteDto: ReporteDto, tipo: string) {
    const reporteStrategy = this.reporteFactory.obtenerEstrategiaReporte(
      sesionDto.nombreRol as RolEnum
    )
    let tabla
    switch (tipo) {
      case 'segunda': {
        const resultado = await reporteStrategy.obtenerSegundaSeccion(
          sesionDto,
          reporteDto
        )
        tabla = resultado.tabla
        break
      }
      case 'tercera': {
        const resultado = await reporteStrategy.obtenerTerceraSeccion(
          sesionDto,
          reporteDto
        )
        tabla = resultado.tabla
        break
      }
      case 'cuarta': {
        const resultado = await reporteStrategy.obtenerCuartaSeccion(
          sesionDto,
          reporteDto
        )
        tabla = resultado.tabla
        break
      }
      case 'quinta': {
        const resultado = await reporteStrategy.obtenerQuintaSeccion(
          sesionDto,
          reporteDto
        )
        tabla = resultado.tabla
        break
      }
      default:
        throw new BadRequestException('Tipo de reporte inválido')
    }

    const contenido = tabla.contenido
    const datosCsv = contenido.map((item) =>
      tabla.columnas.map((col) => item[col.key] ?? '')
    )
    const csv = unparse({
      fields: tabla.columnas.map((c) => c.label),
      data: datosCsv,
    })
    return csv
  }
}
