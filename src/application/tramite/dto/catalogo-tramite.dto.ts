import { NotFoundException } from '@nestjs/common'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { isUUID } from 'class-validator'

import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from '../../../common/validation'

export class CatalogoTramiteDto {
  @ApiProperty({ example: 'tramite' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string

  @ApiProperty({
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  idEntidad: number

  @ApiProperty({
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  idTramite: number

  @ApiProperty({ example: 'tramite' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(1000)
  slugTramite: string

  @ApiProperty({ example: 'TRAMITE' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(1000)
  nombre: string

  @ApiProperty({ example: 'TR' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(250)
  sigla?: string

  @ApiProperty({ example: 'Descripción trámite' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(2000)
  descripcion?: string

  @ApiProperty({ example: 'Categorías' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  categorias?: string
}

export class HabilitarTramiteDto {
  @ApiProperty({ example: ['ef72d31b-68fd-4a27-a969-30a9fa580120'] })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value.length === 0)
      throw new NotFoundException(`Se espera mínimamente un elemento`)
    for (const item of value) {
      const esUuid = isUUID(item)
      if (!esUuid) {
        throw new NotFoundException(`El valor ${item} no es uuid`)
      }
    }
    return value
  })
  @IsArray()
  idsTramites: string[]

  idEntidad?: string
}
