import { ApiProperty } from '@nestjs/swagger'

import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  ValidateNested,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { ActualizarNodo, MapeoDto } from './nodo.dto'

export class DestinatarioDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  origen: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  destino: string

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  estatico: boolean
}

export class MensajeDto {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => DestinatarioDto)
  destinatario: DestinatarioDto

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  asunto: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  contenido: string
}

export class ConfiguracionMensajeriaDto {
  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => MensajeDto)
  mensaje: MensajeDto
}

export class ActualizarNodoMensajeriaDto extends ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ConfiguracionMensajeriaDto)
  configuracion: ConfiguracionMensajeriaDto
}
