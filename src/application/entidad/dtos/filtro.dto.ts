import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

import {
  CredencialEstado,
  EntidadEstado,
  PeticionEstado,
  TipoComponente,
  TipoCredencial,
  TipoFormulario,
  TipoPeticionEnum,
} from '../constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsBoolean,
} from '@/common/validation'

export class FiltroEntidadDto extends PaginacionQueryDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(EntidadEstado)
  estado: string
}

export class FiltroPeticionDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  categoria?: Array<string>

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(PeticionEstado)
  estado?: string

  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value
  )
  @ApiPropertyOptional({
    type: [String],
    enum: TipoPeticionEnum,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(TipoPeticionEnum, { each: true })
  tipo?: string
}

export class FiltroCredencialDto extends PaginacionQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(CredencialEstado)
  estado?: string

  @ApiPropertyOptional({ type: [String], enum: TipoCredencial })
  @IsOptional()
  @IsArray()
  @IsEnum(TipoCredencial, { each: true })
  tipos?: TipoCredencial[]
}

export class FiltroFormularioDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  estado?: Array<string>

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsOptional()
  tipo?: string

  @ApiProperty({ example: '12-11-2024 12-12-2024' })
  @IsOptional()
  @IsString()
  desdeHasta: string
}

export class FiltroObjetoDto extends PaginacionQueryDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(TipoComponente)
  tipoComponente: string

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  sesion?: boolean

  @IsOptional()
  @IsEnum(TipoFormulario)
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  grupo?: TipoFormulario
}
