import { FirmadorDto } from '../dto/firmador.dto'
import { ResultValidadorDto, ValidadorDto } from '../dto/validador.dto'

export interface FirmadorInterface {
  firmarPdf(data: FirmadorDto): Promise<string>
  validarFirmaPdf(data: ValidadorDto): Promise<ResultValidadorDto[]>
}
