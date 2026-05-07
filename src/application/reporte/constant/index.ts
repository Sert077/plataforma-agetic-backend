export const REPORTE_TODOS = 'TODOS'

export const meses = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

export enum TipoGestionEnum {
  TODOS = 'TODOS',
  ASISTIDO = 'ASISTIDO',
  DIGITAL = 'DIGITAL',
}

export enum EstadoGeneralEnum {
  TODOS = 'TODOS',
  PENDIENTE = 'PENDIENTE',
  OBSERVADO = 'OBSERVADO',
  RECHAZADO = 'RECHAZADO',
  ANULADO = 'ANULADO',
  FINALIZADO = 'FINALIZADO',
}

export const EstadoGeneralGrafica = [
  EstadoGeneralEnum.PENDIENTE,
  EstadoGeneralEnum.FINALIZADO,
  EstadoGeneralEnum.OBSERVADO,
  EstadoGeneralEnum.RECHAZADO,
  EstadoGeneralEnum.ANULADO,
]

// KPI - Primera Sección
export interface KpiType {
  label: string
  valor: string
}

export interface PrimeraSeccionType {
  kpi: KpiType[]
}

// BarChart - Segunda Sección
export interface SerieType {
  label: string
  valueFormatter?: string
  data: number[]
  color?: string
}

export interface XYAxisType {
  data?: string[] | number[]
  label?: string
}

export interface BarChartType {
  layout?: 'horizontal' | 'vertical'
  xAxis?: Array<XYAxisType>
  yAxis?: Array<XYAxisType>
  series: Array<SerieType>
}

export interface LineChartType {
  xAxis?: Array<XYAxisType>
  yAxis?: Array<XYAxisType>
  series: Array<SerieType>
}

export interface SegundaSeccionType {
  grafica: GraficaSegundaSeccionType
  tabla: TablaSegundaSeccionType
}

export interface ContenidoSupervisorType {
  tramitesAsignados: string
  tramitesConcluidos: string
  tasaConclusion: string
  tiempoPromedioDias: string
  nombreUsuarioPaso: string
}

interface DatosGrafica {
  totalTramites: string
  tramitesAsistidos: string
  tramitesDigitales: string
}

interface ContenidoUnidadType extends DatosGrafica {
  nombreAgencia: string
  sobreTotalAgencia: string
}

export interface ContenidoEntidadType extends DatosGrafica {
  nombreUnidad: string
  sobreTotalUnidad: string
}

export interface ContenidoPlataformaType extends DatosGrafica {
  estadoGeneral: string
  sobreTotalEstado: string
}

interface ColumnasType {
  key: string
  label: string
}

interface TablaSegundaSeccionType {
  contenido:
    | ContenidoSupervisorType[]
    | ContenidoUnidadType[]
    | ContenidoEntidadType[]
    | ContenidoPlataformaType[]
  columnas: ColumnasType[]
}

interface GraficaSegundaSeccionType {
  barChart: BarChartType
}

// Tercera Seccion
export interface TerceraSeccionType {
  grafica: GraficaTerceraSeccionType
  tabla: TablaTerceraSeccionType
}

export interface GraficaTerceraSeccionType {
  barChart: BarChartType
}

export interface ContenidoPlataforma3SType {
  nombreEntidad: string
  total: number
  porcentaje: string
  asistidos: number
  digitales: number
  tiempoPromConclusion: string
  tiempoPromConclusionDigital: string
  tiempoPromConclusionAsistido: string
  tasaConclusion: string
}

export interface ContenidoEntidad3SType {
  nombreUnidad: string
  total: number
  porcentaje: string
  asistidos: number
  digitales: number
  tiempoPromConclusion: string
  tasaConclusion: number
}

export interface ContenidoUnidad3SType {
  operador: string
  asignados: number
  concluidos: number
  tiempoPromedio: number
  tasaConclusion: string
}

export interface TablaTerceraSeccionType {
  contenido:
    | ContenidoPlataforma3SType[]
    | ContenidoEntidad3SType[]
    | ContenidoUnidad3SType[]
  columnas: ColumnasType[]
}

// Cuarta Sección
export interface CuartaSeccionType {
  grafica: GraficaCuartaSeccionType
  tabla: TablaCuartaSeccionType
}

interface GraficaCuartaSeccionType {
  barChart: BarChartType
}

interface TablaCuartaSeccionType {
  contenido: any[]
  columnas: ColumnasType[]
}

// Quinta Sección
export interface QuintaSeccionType {
  grafica: GraficaQuintaSeccionType
  tabla: TablaQuintaSeccionType
}

interface GraficaQuintaSeccionType {
  lineChart: LineChartType
}

interface TablaQuintaSeccionType {
  contenido: any[]
  columnas: ColumnasType[]
}

// Datos - Response
export interface DatosResponseType {
  primeraSeccion: PrimeraSeccionType
  segundaSeccion: SegundaSeccionType
  terceraSeccion: TerceraSeccionType
  cuartaSeccion: CuartaSeccionType
  quintaSeccion: QuintaSeccionType
}
