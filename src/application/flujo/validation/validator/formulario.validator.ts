import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { MapeoDto } from './comun.validator'

export class MapeoListaDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rutaListaDestino: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rutaListaOrigen: string

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

export class EstadosDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  entrada: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  proceso: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  salida: string
}

export class AccionesDto {
  @IsOptional()
  @IsBoolean()
  aprobar: boolean

  @IsOptional()
  @IsBoolean()
  firmar: boolean
}

export class ValidarEntradaDatosFormulario {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoListaDto)
  mapeoListasConfig: MapeoListaDto[]

  @IsOptional()
  @ValidateNested()
  @Type(() => AccionesDto)
  acciones: AccionesDto

  @IsOptional()
  @ValidateNested()
  @Type(() => EstadosDto)
  estados: EstadosDto
}
