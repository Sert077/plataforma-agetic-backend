import { SesionDto } from '@/common/dto/sesion.dto'
import {
  PrimeraSeccionType,
  SegundaSeccionType,
  TerceraSeccionType,
  CuartaSeccionType,
  QuintaSeccionType,
} from '../constant'
import { EntityManager } from 'typeorm'
import { ReporteDto } from '../dto/reporte.dto'

export interface ReporteStrategy {
  obtenerPrimeraSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ): Promise<PrimeraSeccionType>

  obtenerSegundaSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ): Promise<SegundaSeccionType>

  obtenerTerceraSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ): Promise<TerceraSeccionType>

  obtenerCuartaSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ): Promise<CuartaSeccionType>

  obtenerQuintaSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ): Promise<QuintaSeccionType>

  validarReporte(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  )
}
