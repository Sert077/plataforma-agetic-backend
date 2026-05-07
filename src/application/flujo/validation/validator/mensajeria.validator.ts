import {
  IsNotEmpty,
  ValidateNested,
  IsOptional,
  IsString,
  IsBoolean,
} from 'class-validator'
import { Transform, Type } from 'class-transformer'
import { MapeoDto } from './comun.validator'

export class DestinatarioDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  origen: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  destino: string

  @IsOptional()
  @IsBoolean()
  estatico: boolean
}

export class MensajeDto {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => DestinatarioDto)
  destinatario: DestinatarioDto

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  asunto: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  contenido: string
}

export class ValidarEntradaDatosMensajeria {
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

export class ValidarMensajeMensajeria {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => MensajeDto)
  mensaje: MensajeDto
}
