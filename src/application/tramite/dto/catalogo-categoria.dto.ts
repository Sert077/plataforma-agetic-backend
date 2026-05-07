import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator'

export class CatalogoCategoriaDto {
  @ApiProperty({ example: 'Nombre de la categoría' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(1000)
  nombre: string

  @ApiProperty({ example: 'Slug para la url' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(1000)
  slug: string

  @ApiProperty({ example: 'Descripción de la categoría' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(2000)
  descripcion?: string

  @ApiProperty({ example: 'Descripción de la categoría' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(1000)
  icono?: string

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  idCategoria: number

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}
