import { ApiProperty } from '@nestjs/swagger'

import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsString,
  ValidateNested,
  IsOptional,
  IsUUID,
  IsBooleanString,
  ValidateIf,
  Length,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { IsJsonObject } from '@/common/validation/json-object.validator'
import {
  ActualizarNodo,
  DocumentoPrevioDto,
  MapeoDto,
  MapeoListaDto,
} from './nodo.dto'

export class AccionesDto {
  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  firmar: boolean

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  aprobar: boolean
}

export class EstadosDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(8, 60)
  entrada: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(8, 60)
  proceso: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(8, 60)
  salida: string
}

export class ObservacionDto {
  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  recuperar: boolean
}

export class ConfiguracionFormularioDto {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ObservacionDto)
  observacion: ObservacionDto

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => AccionesDto)
  acciones: AccionesDto

  @ApiProperty()
  @IsOptional()
  @IsBooleanString()
  habilitarEstados: boolean

  @ApiProperty()
  @ValidateIf((o) => o.habilitarEstados === 'true')
  @ValidateNested()
  @Type(() => EstadosDto)
  estados: EstadosDto

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoListaDto)
  mapeoListasConfig: MapeoListaDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DocumentoPrevioDto)
  documentosPrevios: DocumentoPrevioDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested()
  @Type(() => CatalogoObservacionRechazoDto)
  catalogoObservacion: CatalogoObservacionRechazoDto[]

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested()
  @Type(() => CatalogoObservacionRechazoDto)
  catalogoRechazo: CatalogoObservacionRechazoDto[]

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  autoDerivar: boolean
}

export class AsignacionPermisoDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idGrupo: string

  @ApiProperty()
  @IsOptional()
  @IsJsonObject({
    message: 'Permisos debe ser un objeto JSON válido',
  })
  permisos: { [key: string]: boolean }
}

export class ActualizarNodoFormularioDto extends ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ConfiguracionFormularioDto)
  configuracion: ConfiguracionFormularioDto

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => AsignacionPermisoDto)
  asignacionPermisos: AsignacionPermisoDto

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idRecurso: string
}

export class CatalogoObservacionRechazoDto {
  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  valor: string
}
