import {
  ConfirmacionQR,
  ConfirmacionQRResult,
  CuerpoQRDto,
  ExitoQR,
} from './qr.dto'

export interface QRInterface {
  generarQR(data: CuerpoQRDto): Promise<ExitoQR>
  confirmacionQR(data: ConfirmacionQR): Promise<ConfirmacionQRResult>
}
