import { ApiProperty } from '@nestjs/swagger'
import {
  IsArray,
  IsOptional,
  IsString,
  ValidateNested,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { MapeoDto } from './comun.validator'
import { IsEnum, IsNotEmpty } from 'class-validator'
import { Operacion } from '../../constant'

export class MapeoListaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rutaListaOrigen: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rutaListaDestino: string

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(Operacion)
  operacion: Operacion

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string
}

export class ValidarEntradaDatosTarea {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}
