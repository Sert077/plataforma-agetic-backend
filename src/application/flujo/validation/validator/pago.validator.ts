import {
  IsNotEmpty,
  ValidateNested,
  IsOptional,
  IsString,
  IsBoolean,
  IsUUID,
  IsArray,
  IsInt,
  IsPositive,
  IsIn,
} from 'class-validator'
import { Transform, Type } from 'class-transformer'

export class ProductosDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  id: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @IsNotEmpty()
  @Transform(({ value }) => value?.trim?.() ?? value)
  precio: string

  @IsNotEmpty()
  @Transform(({ value }) => Number(value?.trim()))
  @IsInt()
  @IsPositive()
  cantidad: number

  @IsNotEmpty()
  @IsBoolean()
  dinamico: boolean

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsIn(['date', 'number', 'string', 'boolean', 'object', 'array'])
  tipoOrigen?: string
}

export class ValidarConfiguracionGeneralPpe {
  @IsNotEmpty()
  @IsUUID()
  credencialPpe: string

  @IsOptional()
  @IsUUID()
  credencialPpte: string
}

export class ValidarProductosPpe {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductosDto)
  productos: ProductosDto[]
}
