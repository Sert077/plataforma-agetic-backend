import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator'
import { FlujoEstado, TipoVersion } from '../constant'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsUUID } from '@/common/validation'
import { plainToInstance, Transform, Type } from 'class-transformer'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { ActualizarPosionNodoDto } from './nodo.dto'
import { CrearConexionDto } from './conexion.dto'

export class FlujoDto {
  @ApiProperty({
    example: 'Mi Flujo',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(255)
  nombre: string

  @ApiProperty({
    example: 'Descripcion de mi flujo',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsOptional()
  @MinLength(1)
  @MaxLength(1000)
  descripcion: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idTramite: string

  @ApiProperty({
    example: '1',
  })
  @IsNotEmpty()
  @IsNumber()
  versionEntera: number

  @ApiProperty({
    example: '0',
  })
  @IsNotEmpty()
  @IsNumber()
  versionDecimal: number
}

export class CrearFlujoDto {
  @ApiProperty({
    example: 'Mi Flujo',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre: string

  @ApiProperty({
    example: 'Descripcion de mi flujo',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsOptional()
  @MinLength(1)
  @MaxLength(1000)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,+*@#"";:<>\s]+$/)
  descripcion: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idTramite: string

  @ApiProperty({ example: true })
  @IsNotEmpty()
  @IsBoolean()
  rectificacion: boolean
}

export class PublicarFlujoDto {
  @ApiProperty({
    example: 'MAYOR',
    enum: TipoVersion,
  })
  @IsEnum(TipoVersion)
  @IsNotEmpty()
  tipoVersion: TipoVersion
}

export class ReasignacionGrupoDto {
  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idGrupo: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idGrupoImportado: string
}

export class ImportarFlujoDto {
  @ApiProperty({
    example: 'S1EECLQE1A',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(8)
  @MaxLength(100)
  contrasena: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idTramite: string

  @ApiProperty({
    example:
      '[{"idGrupo":"0462bd6b-b6bd-452d-8979-3b757b08477b","idGrupoImportado":"12345678-abcd-1234-efgh-567890abcdef"}]',
    description: 'Debe enviarse como un string en formato JSON',
  })
  @IsNotEmpty()
  @Transform(({ value }) => {
    try {
      const parsedValue = JSON.parse(value)
      if (!Array.isArray(parsedValue)) {
        throw new Error('reasignacionesGrupos debe ser un array de objetos')
      }
      return plainToInstance(ReasignacionGrupoDto, parsedValue)
    } catch {
      throw new Error('Formato inválido para reasignacionesGrupos')
    }
  })
  @ValidateNested({ each: true })
  @Type(() => ReasignacionGrupoDto)
  reasignacionesGrupos: ReasignacionGrupoDto[]
}

export class ExportarFlujoDto {
  @ApiProperty({
    example: 'Mi Flujo',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsOptional()
  @MinLength(5)
  @MaxLength(255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre?: string

  @ApiProperty({
    example: 'S1EECLQE1A',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(8)
  @MaxLength(100)
  contrasena: string
}

export class ActualizarFlujoDto {
  @ApiProperty({
    example: 'Mi Flujo',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre: string

  @ApiProperty({
    example: 'Descripcion de mi flujo',
  })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsOptional()
  @MinLength(1)
  @MaxLength(1000)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,+*@#"";:<>\s]+$/)
  descripcion: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idTramite: string

  @ApiProperty({ example: true })
  @IsNotEmpty()
  @IsBoolean()
  rectificacion: boolean
}

export class ActualizarEstadoFlujoDto {
  @ApiProperty({ example: 'PUBLICAR' })
  @IsNotEmpty()
  @IsEnum(FlujoEstado)
  estado: string
}

export class ParamUuidFlujoDto {
  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsNotEmpty()
  @IsUUID()
  idFlujo: string
}

export class GuardarPosicionesFlujo {
  @IsArray()
  nodos: ActualizarPosionNodoDto[]

  @IsArray()
  conexiones: CrearConexionDto[]
}

export class ErroresFlujoDto {
  @IsUUID()
  idNodo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipoNodo: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombreNodo: string

  @IsArray()
  errores: Array<string>
}

export class FiltroFlujoDto extends PaginacionQueryDto {
  @Transform(({ value }) => (value ? value.split(',') : null))
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  estado?: Array<string>

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsOptional()
  descripcion?: string

  @ApiProperty({ example: '12-11-2024 12-12-2024' })
  @IsOptional()
  @IsString()
  desdeHasta: string
}
