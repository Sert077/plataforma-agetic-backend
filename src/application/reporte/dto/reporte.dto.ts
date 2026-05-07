import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { EstadoGeneralEnum, TipoGestionEnum } from '../constant'
import { IsArray } from 'class-validator'

export class ReporteDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  fechaDesde: string

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  fechaHasta: string

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  entidades: string[]

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional({ each: true })
  unidades?: string[]

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional({ each: true })
  agencias?: string[]

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  tramites: string[]

  @ApiProperty({
    type: [EstadoGeneralEnum],
    enum: EstadoGeneralEnum,
    isArray: true,
  })
  @IsArray()
  @IsNotEmpty({ each: true })
  @IsEnum(EstadoGeneralEnum, { each: true })
  estados: EstadoGeneralEnum[]

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(TipoGestionEnum)
  tipoGestion: TipoGestionEnum

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional({ each: true })
  operadores?: string[]
}

export class ReporteFiltroDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  fechaDesde: string

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  fechaHasta: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entidades: string[]

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  tramites: string[]

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(EstadoGeneralEnum)
  estadoGeneral: EstadoGeneralEnum[]

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(TipoGestionEnum)
  tipoGestion: TipoGestionEnum

  @ApiProperty()
  @IsOptional()
  @IsString()
  operadores?: string[]
}
