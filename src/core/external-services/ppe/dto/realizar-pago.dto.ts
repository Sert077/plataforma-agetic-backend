import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from '../../../../common/validation'
import { Transform } from 'class-transformer'

export class PagoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @ApiProperty()
  @IsOptional()
  datosSesion?: DatosSesionDto[]

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  metaDatosTransaccion?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoOrden: string

  @ApiProperty()
  @IsNotEmpty()
  datosPago: DatosPagoDto

  @ApiProperty()
  @IsNotEmpty()
  productos: ProductoDto[]

  @ApiProperty()
  @IsOptional()
  facturacion?: FacturacionDto
}

export class DatosSesionDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idToken?: string
}

export class DatosPagoDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  correo?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombresCliente: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  apellidosCliente?: string

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  tipoDocumentoCliente?: number

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  numeroDocumentoCliente: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  fechaNacimientoCliente?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  cuentaBancaria?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  montoTotal: number

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  moneda?: string

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  tipoCambioMoneda?: number
}

export class ProductoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  actividadEconomica: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoSin?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  precioUnitario: number

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  unidadMedida: number

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  montoDescuento?: number

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  cantidad: number
}

export class FacturacionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  municipio: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  departamento?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  telefono: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  razonSocial?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  tipoDocumentoIdentidad: number

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  documentoIdentidad: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  complemento?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  montoTotal: number

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  montoDescuentoAdicional?: number

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  montoGiftcard?: number

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  tipoCambio: number

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  formatoFactura?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  correo?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  documentoSector: number
}
