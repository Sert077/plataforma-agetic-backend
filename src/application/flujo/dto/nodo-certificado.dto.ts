import { ApiProperty } from '@nestjs/swagger'

import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
  IsEnum,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { ArrayMaxSize } from 'class-validator'
import { TipoFirma } from '../constant'
import {
  ActualizarNodo,
  DocumentoPrevioDto,
  MapeoDto,
  MapeoListaDto,
} from './nodo.dto'

export class InformacionAdicionalDto {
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
}

export class QrDto {
  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  informacionAdicional: MapeoDto[]

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  enlace: boolean
}

export class FirmaDto {
  @ApiProperty()
  @IsOptional()
  @IsEnum(TipoFirma)
  tipoFirma: TipoFirma

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  @Transform(({ value }) => value?.trim?.() ?? value)
  certificado: string

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  @Transform(({ value }) => value?.trim?.() ?? value)
  grupo: string
}

export class ConfiguracionCertificadoDto {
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
  @ValidateNested()
  @Type(() => QrDto)
  qr: QrDto

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DocumentoPrevioDto)
  documentosPrevios: DocumentoPrevioDto[]

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  selloAgua: boolean

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => FirmaDto)
  firma: FirmaDto
}

export class ActualizarNodoCertificadoDto extends ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => ConfiguracionCertificadoDto)
  configuracion: ConfiguracionCertificadoDto

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idRecurso: string
}
