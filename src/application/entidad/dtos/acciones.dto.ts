import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator'
import { Transform } from 'class-transformer'
import { MapeoDto } from '@/application/flujo/validation/validator/comun.validator'
import { MapeoListaDto } from '@/application/flujo/dto/nodo.dto'
import { VisibilidadDto } from './formulario-estructura.dto'

export class AccionesFormDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  id: string

  @IsOptional()
  visibilidad: VisibilidadDto

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  nombre: string

  @IsBoolean()
  deshabilitarCampos: boolean

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  icono: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  titulo: string

  @IsBoolean()
  requerido: boolean

  @IsBoolean()
  deshabilitado: boolean

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  peticion: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  categoria: string

  @IsArray()
  mapeoParams: MapeoDto[]

  @IsArray()
  mapeoParamsRuta: MapeoDto[]

  @IsArray()
  mapeoBody: MapeoDto[]

  @IsArray()
  mapeoResponse: MapeoDto[]

  @IsArray()
  mapeoResponseListas: MapeoListaDto[]
}
