import {
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
  ValidateNested,
} from '@/common/validation'
import { PropiedadesDto } from './crear-modulo.dto'

import { Transform, Type } from 'class-transformer'
import { ApiProperty } from '@nestjs/swagger'

export class ActualizarModuloDto {
  @ApiProperty({ example: 'Trámites' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  label: string

  @ApiProperty({ example: '/admin/tramites' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  url: string

  @ApiProperty({ example: 'Módulo de trámites' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty()
  @ValidateNested()
  @Type(() => PropiedadesDto)
  propiedades: PropiedadesDto

  @IsOptional()
  @IsNumberString()
  idModulo?: string

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}
