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

export class CatalogoEntidadDto {
  @ApiProperty({
    example:
      'AGENCIA DE GOBIERNO ELECTRÓNICO Y TECNOLOGIAS DE INFORMACION Y COMUNICACION ',
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(250)
  denominacion: string

  @ApiProperty({ example: 'AGETIC' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(250)
  sigla: string

  @ApiProperty({ example: 'archivos/AGETIC.png' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  logo?: string

  @ApiProperty({ example: '123' })
  @IsNotEmpty()
  @IsNumber()
  codigo: number

  @ApiProperty({ example: '1' })
  @IsNotEmpty()
  @IsNumber()
  idEntidad: number

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}

export class IdsCatalogoEntidadDto {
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
  ids: string[]
}
