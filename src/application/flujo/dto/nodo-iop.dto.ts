import { ApiProperty } from '@nestjs/swagger'
import {
  IsArray,
  ValidateNested,
  IsOptional,
  IsUUID,
} from '@/common/validation'
import { Type } from 'class-transformer'
import { ActualizarNodo, MapeoDto, MapeoListaDto } from './nodo.dto'

export class ConfiguracionIopDto {
  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoBody: MapeoDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoListaDto)
  mapeoBodyListas: MapeoListaDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoParams: MapeoDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoPathParams: MapeoDto[]
}

export class ActualizarNodoIopDto extends ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ConfiguracionIopDto)
  configuracion: ConfiguracionIopDto

  @IsOptional()
  @IsUUID()
  idRecurso: string
}

export class ConfiguracionIopCifradoDto extends ConfiguracionIopDto {}

export class ActualizarNodoIopCifradoDto extends ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ConfiguracionIopCifradoDto)
  configuracion: ConfiguracionIopCifradoDto

  @IsOptional()
  @IsUUID()
  idRecurso: string
}
