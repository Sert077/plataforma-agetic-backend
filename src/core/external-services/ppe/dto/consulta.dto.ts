import { ApiProperty } from '@nestjs/swagger'
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from '../../../../common/validation'
import { Transform } from 'class-transformer'

export class ConsultaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  finalizado: boolean

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  mensaje: string

  @ApiProperty()
  @IsNotEmpty()
  datos: DatosDto
}

export class DatosDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoOrden: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  metodoPago: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  total: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  moneda: string

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  fecha: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado: string

  @ApiProperty()
  @IsNotEmpty()
  detalleMedioPago?:
    | DetalleMedioPagoPPTEDto
    | DetalleMedioPagoTarjetaDto
    | DetalleMedioPagoQRDto
}

export class DetalleMedioPagoPPTEDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  cpt: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  idCpt: number

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  tramiteId: number

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  finVigencia: string

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  fechaValidez: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  inicioVigencia: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  canal?: string

  @ApiProperty()
  @IsOptional()
  @IsDateString()
  fecha?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string

  @ApiProperty()
  @IsOptional()
  @IsArray()
  transacciones?: string[]
}

export class DetalleMedioPagoTarjetaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  transaccionid: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoRespuesta: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombreServicio: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipoServicio: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  transaccionUuid: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  numeroReferencia: string
}

export class DetalleMedioPagoQRDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idQr: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoQr?: string

  @ApiProperty()
  @IsOptional()
  @IsDateString()
  finVigencia?: string
}
