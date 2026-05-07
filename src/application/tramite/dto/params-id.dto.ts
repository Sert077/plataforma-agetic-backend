import { ApiProperty } from '@nestjs/swagger'

import { IsUUID, IsOptional, IsString } from '@/common/validation'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { Transform } from 'class-transformer'
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
} from 'class-validator'
import { TramiteCertificacionTipo } from '../constants'
import { DataMosparoDto } from '@/core/mosparo/dto/mosparo.dto'

export class TramiteUuidDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31', name: 'id' })
  @IsUUID()
  idTramite: string
}

export class FlujoUuidDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsUUID()
  idFlujo: string
}

export class TramiteCertificacionUuidDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsUUID()
  idTramiteCertificacion: string
}

export class TramiteReclamoDto {
  @ApiProperty({
    example: [
      '82396d2b-0279-4be1-8062-3bd5a0036c31',
      '12d53abf-07fa-49af-a857-8ac9f57a3a90',
    ],
    isArray: true,
    description: 'Lista de UUIDs de trámites de certificación',
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  idsTramiteCertificacion: string[]
}

export class PeticionFormPathParams extends TramiteCertificacionUuidDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsUUID()
  idPeticion: string
}

export class TipoTramiteCertificacionDto {
  @ApiProperty({ example: 'test' })
  @IsNotEmpty()
  @IsEnum(TramiteCertificacionTipo)
  tipo: TramiteCertificacionTipo

  @IsOptional()
  @IsUUID()
  idFlujo: string

  @IsOptional()
  @IsUUID()
  idRectificacion?: string
}
export class TramitePasoUuidDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsUUID()
  idTramitePaso: string
}

export class PaginacionTramiteDto extends PaginacionQueryDto {
  @ApiProperty({ example: '12-11-2024 12-12-2024' })
  @IsOptional()
  desdeHasta: string

  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsOptional()
  @IsUUID()
  idEntidad: string

  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsOptional()
  @IsUUID()
  idUnidad: string

  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  solicitante: string

  @ApiProperty({ example: 'Agetic-dss23' })
  @IsOptional()
  @IsString()
  codigoTramite: string

  @ApiProperty({ example: 'true' })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  firma: boolean
}

export class TramiteBandejasDto {
  @ApiProperty({ example: 'SOLICITANTE' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rolUsuario: string

  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsOptional()
  @IsUUID()
  idEntidad: string

  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsOptional()
  @IsUUID()
  idUnidad: string

  @ApiProperty({ example: '00012343' })
  @IsOptional()
  nroTramite: string
}

export class TramiteEntidadDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsOptional()
  @IsUUID()
  idEntidad: string
}

export class IdsTramitePasoYTramiCertificacion {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsUUID()
  idTramitePaso: string

  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsUUID()
  idTramiteCertificacion: string
}

export class DocumentoCiteDto {
  @ApiProperty({ example: 'MIN-EDU/FROASSAD/7YNDG632/2025', name: 'cite' })
  @IsString()
  @IsNotEmpty()
  cite: string

  @IsNotEmpty()
  dataMosparo: DataMosparoDto
}

export class FlujoPublicadoDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31', name: 'id' })
  @IsUUID()
  idTramite: string

  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsUUID()
  idFlujo: string
}
