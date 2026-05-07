import { ReporteadorEjsDto, ReporteadorHtmlDto } from '../dto/reporteador.dto'

export interface ReporteadorService {
  generarPdfHtml(data: ReporteadorHtmlDto): Promise<string>
  generarPdfEjs(data: ReporteadorEjsDto): Promise<string>
}
