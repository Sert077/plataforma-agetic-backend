import { Type } from 'class-transformer'
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator'

export class CuerpoQRDto {
  @IsNotEmpty()
  @IsString()
  accessToken: string

  @IsNotEmpty()
  @IsBoolean()
  mostrarEnlace: boolean

  @IsNotEmpty()
  @IsUUID()
  codigoTransaccion: string

  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => DocumentoDigitalDto)
  documentoDigital: DocumentoDigitalDto
}

class DocumentoDigitalDto {
  @IsNotEmpty()
  @IsString()
  codigoDocumento: string

  @IsNotEmpty()
  @IsString()
  nombreDocumento: string

  @IsOptional()
  @IsString()
  descripcionDocumento?: string

  @IsOptional()
  @IsString()
  enlaceDocumento?: string

  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ValidezDto)
  validez: ValidezDto

  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TitularesDto)
  titulares: TitularesDto[]

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => MetadataDto)
  metadatos?: MetadataDto[]
}

class ValidezDto {
  @IsNotEmpty()
  @IsString()
  fechaEmision: string

  @IsOptional()
  @IsString()
  fechaExpiracion?: string
}

class TitularesDto {
  @IsNotEmpty()
  @IsString()
  nombreCompleto: string

  @IsNotEmpty()
  @IsString()
  @MaxLength(3, {
    message: 'El TIPO de documento no puede tener más de 3 caracteres',
  })
  tipoDocumento: string // CI, CIE

  @IsNotEmpty()
  @IsString()
  @MaxLength(15, {
    message: 'El numero de documento no puede tener más de 15 caracteres',
  })
  numeroDocumento: string

  @IsNotEmpty()
  @IsString()
  @MaxLength(20, { message: 'El rol no puede tener más de 20 caracteres' })
  rol: string
}

class MetadataDto {
  @IsOptional()
  @IsString()
  @MaxLength(20, { message: 'La clave no puede tener más de 20 caracteres' })
  clave?: string

  @IsOptional()
  @IsString()
  @MaxLength(20, { message: 'El valor no puede tener más de 20 caracteres' })
  valor?: string
}

export class QRGenerarResult {
  finalizado: boolean
  mensaje: string
  datos: ExitoQR
}

export class ExitoQR {
  qrImagen: string
}

export class ConfirmacionQR {
  @IsNotEmpty()
  @IsUUID()
  codigoTransaccion: string
}

export class ConfirmacionQRResult {
  finalizado: boolean
  mensaje: string
  datos: ConfirmacionQR
}

export class AnularDto {
  codigoTransaccion: string
}

export class AnularResult {
  finalizado: boolean
  mensaje: string
}
