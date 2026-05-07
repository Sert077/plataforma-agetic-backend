import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from 'class-validator'

export class ValidadorDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  base64: string
}

export interface ResultValidadorDto {
  noModificado: boolean
  cadenaConfianza: boolean
  firmadoDuranteVigencia: boolean
  firmadoAntesRevocacion: boolean
  versionado: boolean
  timeStamp: string | null
  fechaFirma: string // ISO
  certificado: CertificadoFirmaDto
}

interface CertificadoFirmaDto {
  ci: string
  nombreSignatario: string
  cargoSignatario: string
  organizacionSignatario: string
  emailSignatario: string
  nombreECA: string
  descripcionECA: string
  inicioValidez: string // ISO
  finValidez: string // ISO
  revocado: any | null
}
