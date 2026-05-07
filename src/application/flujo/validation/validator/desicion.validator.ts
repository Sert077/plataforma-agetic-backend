import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  ValidateNested,
  IsString,
} from 'class-validator'
import { Transform, Type } from 'class-transformer'
import { MapeoDto } from './comun.validator'

export class CompuertaDto {
  @IsNotEmpty()
  @IsUUID()
  idNodo: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string
}

export class ValidarEntradaDatosDecision {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

export class ValidarCompuertaDecision {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested()
  @Type(() => CompuertaDto)
  compuertas: CompuertaDto[]
}
