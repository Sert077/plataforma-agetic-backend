import {
  IsArray,
  IsOptional,
  IsString,
  ValidateNested,
  IsNotEmpty,
  ArrayMinSize,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { MapeoDto } from './comun.validator'

export class RutaDto {
  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1, { message: 'Debe tener al menos una agencia' })
  idAgencias: string[]

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string
}

export class ValidarEntradaDatosDerivador {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

export class ValidarRutasDerivador {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RutaDto)
  rutas: RutaDto[]
}
