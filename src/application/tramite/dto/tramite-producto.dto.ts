import { Transform } from 'class-transformer'
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class CrearTramiteProductoDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo?: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @IsNotEmpty()
  @IsNumber()
  precioUnitario: number

  @IsNotEmpty()
  @IsNumber()
  unidadMedida: number

  @IsNotEmpty()
  @IsNumber()
  cantidad: number
}

export interface ProductoConfig {
  codigo: string
  descripcion: string
  cantidad: number
}
