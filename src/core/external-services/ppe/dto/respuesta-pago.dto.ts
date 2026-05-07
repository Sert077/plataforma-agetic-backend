import { ApiProperty } from '@nestjs/swagger'
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from '../../../../common/validation'
import { IsNumber } from 'class-validator'
import { Transform } from 'class-transformer'

export class RespuestaPagoDto {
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
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  metodoPago?: string

  @ApiProperty()
  @IsNotEmpty()
  datos:
    | DatosOrdenExitosoDto
    | DatosOrdenRepetidosTarjetaDto
    | DatosOrdenRepetidosPPTEDto
    | DatosOrdenRepetidosQRDto
}

export class DatosOrdenExitosoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoTransaccion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  urlRedireccion: string
}

export class DatosOrdenRepetidosTarjetaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoRespuesta: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  transaccionId: string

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

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  mensajeRespuesta: string
}

export class DatosOrdenRepetidosPPTEDto {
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
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  fechaValidez: string

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  inicioVigencia: string
}

export class DatosOrdenRepetidosQRDto {
  @ApiProperty()
  @IsNotEmpty()
  data: DataDto

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idQr: string

  @ApiProperty()
  @IsNotEmpty()
  header: HeaderDto
}

export class DataDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idQr: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  finVigencia: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoQr?: string
}

export class HeaderDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  message: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  resultCode: number
}

export class RespuestaConsultaPagoDto {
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
  datos: DetalleConsultaDto
}

export class DetalleConsultaDto {
  @ApiProperty()
  @IsNotEmpty()
  detalleMedioPago: DataDto

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoOrden: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  metodoPago?: string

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
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  fecha: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado: string
}
