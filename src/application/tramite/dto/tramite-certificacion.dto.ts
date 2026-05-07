import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  IsDate,
  IsBoolean,
} from '../../../common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class ActualizarTramiteCertificacionDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string

  @IsOptional()
  @IsUUID()
  idTramitePasoActual?: string

  @IsOptional()
  @IsUUID()
  idEntidadActual?: string

  @IsOptional()
  @IsString()
  camino?: string

  @IsOptional()
  @IsDate()
  fechaConclusion?: Date | null
}

export class CrearTramiteCertificacionDto {
  @IsNotEmpty()
  @IsUUID()
  idTramite: string

  @IsNotEmpty()
  @IsUUID()
  idFlujo: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado: string

  @IsNotEmpty()
  @IsUUID()
  idUsuarioSolicitante: string
}

export class FiltroTramiteFallidoDto extends PaginacionQueryDto {
  @ApiProperty({ example: '12-11-2024 12-12-2024' })
  @IsOptional()
  desdeHasta: string

  @ApiProperty({ example: 'Juan Perez' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  solicitante: string

  @ApiProperty({ example: 'AGETIC-WF23S' })
  @IsOptional()
  @IsString()
  codigoTramite: string
}

export class FiltroTramiteSeguimientoDto extends PaginacionQueryDto {
  @ApiProperty({ example: '12-11-2024 12-12-2024' })
  @IsOptional()
  desdeHasta: string

  @ApiProperty({ example: 'Pepito Lopez' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  operador: string

  @ApiProperty({ example: 'Juan Perez' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  solicitante: string

  @ApiProperty({ example: 'agetic-we345' })
  @IsOptional()
  @IsString()
  codigoTramite: string

  @ApiProperty({ example: 'true' })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  agencias: boolean
}

export class ReasignarTramitePasoOperadorDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idUsuarioRol: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(1000)
  observacion: string
}

export class ReasignacionAgenciaDto {
  @IsNotEmpty()
  @IsArray()
  idAgencias: string[]

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(1000)
  observacion?: string
}

export class DerivarASiguientePasoDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idTramitePasoActual: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idNodoDestino: string
}

export class ObtenerCertificadosPdfDto {
  @ApiProperty({ example: ['ba9d1a5cc-4590-5c67-a0b2-a4b37b862802'] })
  @IsNotEmpty()
  @IsArray()
  @IsUUID(undefined, { each: true })
  idsTramiteCertificacion: string[]
}

export class AnulacionDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(100)
  @MaxLength(1000)
  motivo: string
}

export interface AgenciaFilterDto {
  esUnidadCertificadora: boolean
  idEntidad: string
  idsGrupo: string[]
}

export class ObtenerCertificadoDetalleDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsNotEmpty()
  @IsUUID()
  idTramiteCertificacion: string

  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsNotEmpty()
  @IsUUID()
  idTramitePaso: string
}

export class CodigoTransaccionDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsNotEmpty()
  @IsUUID()
  codigoTransaccion: string
}
