import { ApiProperty } from '@nestjs/swagger'
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { ActualizarNodo, MapeoDto, ParamUuidNodoDto } from './nodo.dto'
import { FormateoListaDto } from './nodo-tarea.dto'

export class CompuertaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  idNodo: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string
}

export class ConfigListaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  operacion: string

  @ApiProperty()
  @IsNotEmpty()
  lista: any

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FormateoListaDto)
  formateoLista: FormateoListaDto[]
}

export class ConfiguracionCondicionDto {
  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested()
  @Type(() => CompuertaDto)
  compuertas: CompuertaDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

export class ActualizarNodoCondicionDto extends ActualizarNodo {
  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => ConfiguracionCondicionDto)
  configuracion: ConfiguracionCondicionDto

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ParamUuidNodoDto)
  temp: ParamUuidNodoDto
}
