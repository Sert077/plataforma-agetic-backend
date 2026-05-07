import { ApiProperty } from '@nestjs/swagger'
import { FuenteDatos } from '../constant'
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
  IsEnum,
  IsInt,
  IsPositive,
  IsNumberString,
  MinLength,
  MaxLength,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { ActualizarNodo } from './nodo.dto'
import { IsIn } from 'class-validator'

export class ProductosDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  id: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @ApiProperty()
  @IsOptional()
  @Transform(({ value }) => value?.trim?.() ?? value)
  precio: string

  @ApiProperty()
  @IsOptional()
  @Transform(({ value }) => Number(value?.trim()))
  @IsInt()
  @IsPositive()
  cantidad: number

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  dinamico: boolean

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsIn(['date', 'number', 'string', 'boolean', 'object', 'array'])
  tipoOrigen?: string
}

export class ConfiguracionPpeDto {
  @ApiProperty()
  @IsOptional()
  @IsEnum(FuenteDatos)
  fuenteDatosProductos: FuenteDatos

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  moneda: string

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductosDto)
  productos: ProductosDto[]

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  credencialPpe: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  credencialPpte?: string

  @ApiProperty()
  @IsOptional()
  @IsNumberString()
  @MinLength(8)
  @MaxLength(20)
  @Transform(({ value }) => value?.trim?.() ?? value)
  cuentaBancaria: string
}

export class ActualizarNodoPpeDto extends ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ConfiguracionPpeDto)
  configuracion: ConfiguracionPpeDto
}
