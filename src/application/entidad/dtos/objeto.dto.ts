import { ApiProperty } from '@nestjs/swagger'

import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from '@/common/validation'
import { TipoComponente } from '../constants'
import { Transform } from 'class-transformer'

export class ObjetoDtoDB {
  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  json: { [key: string]: any }

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsOptional()
  descripcion?: string

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idEntidad?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(TipoComponente)
  tipoComponente?: string

  @ApiProperty()
  @IsOptional()
  @IsString({ each: true })
  grupos?: string[]
}
