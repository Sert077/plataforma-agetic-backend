import { ApiProperty } from '@nestjs/swagger'
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { ActualizarNodo, MapeoDto } from './nodo.dto'
import { PlantillaDto } from './plantilla.dto'

export class RutaDto {
  @ApiProperty()
  @IsOptional()
  @IsArray()
  idAgencias: string[]

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  expresion: string
}

export class ConfiguracionDerivadorDto {
  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RutaDto)
  rutas: RutaDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  frecuente?: boolean

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => PlantillaDto)
  plantilla?: PlantillaDto
}

export class ActualizarNodoDerivadorDto extends ActualizarNodo {
  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => ConfiguracionDerivadorDto)
  configuracion: ConfiguracionDerivadorDto
}
