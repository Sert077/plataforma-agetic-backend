import { ApiProperty } from '@nestjs/swagger'
import { NodoTipo } from '../constant'
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
  IsEnum,
  IsOptional,
  IsUUID,
  MaxLength,
  MinLength,
  IsBoolean,
  Matches,
  IsArray,
  IsIn,
  ValidateIf,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { AsignacionPermiso } from '../entity/asignacion-permiso.entity'

export class PosicionDto {
  @ApiProperty()
  @IsNumber()
  x: number

  @ApiProperty()
  @IsNumber()
  y: number
}

export class RecursoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  id: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string
}

export class DocumentoPrevioDto {
  @ApiProperty()
  @IsOptional()
  @IsUUID()
  id: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => RecursoDto)
  recurso: RecursoDto
}

export class NodoDto {
  @ApiProperty()
  @ValidateNested()
  @Type(() => PosicionDto)
  posicion: PosicionDto

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @ApiProperty()
  @IsEnum(NodoTipo)
  tipo: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @IsNotEmpty()
  configuracion: { [key: string]: any }

  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => AsignacionPermiso)
  asignacionPermisos: AsignacionPermiso[]

  @IsNotEmpty()
  @IsUUID()
  idRecurso: string | null

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idFlujo?: string

  camino?: string
}

export class CrearNodoDto {
  @ApiProperty()
  @ValidateNested()
  @Type(() => PosicionDto)
  posicion: PosicionDto

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(5)
  @MaxLength(255)
  nombre: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(10)
  @MaxLength(1000)
  descripcion: string

  @ApiProperty()
  @IsEnum(NodoTipo)
  tipo: string

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idFlujo?: string

  @ApiProperty()
  @IsOptional()
  id?: string
}

export class ClonarNodoDto {
  @ApiProperty()
  @ValidateNested()
  @Type(() => PosicionDto)
  posicion: PosicionDto

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @ApiProperty()
  @IsEnum(NodoTipo)
  tipo: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idRecurso: string | null

  @ApiProperty()
  @IsNotEmpty()
  configuracion: { [key: string]: string }

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  camino?: string
}

export class ActualizarPosionNodoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  id: string

  @ApiProperty()
  @ValidateNested()
  @Type(() => PosicionDto)
  posicion: PosicionDto
}

export class ParamUuidNodoDto {
  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsUUID()
  idNodo: string
}
export class ActualizarEstadoNodo {
  estado: string
}

export class MapeoDto {
  @ApiProperty({
    description: 'Puede ser string, number o boolean',
    type: [String, Number, Boolean],
    required: false,
  })
  @IsOptional()
  @ValidateIf((_, value) => typeof value === 'string')
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @ValidateIf((_, value) => typeof value === 'number')
  @IsNumber()
  @ValidateIf((_, value) => typeof value === 'boolean')
  @IsBoolean()
  origen: string | number | boolean

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  destino: string

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  estatico: boolean

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsIn(['date', 'number', 'string', 'boolean', 'object'])
  tipoDestino?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsIn(['date', 'number', 'string', 'boolean', 'object', 'array'])
  tipoOrigen?: string
}

export class MapeoListaDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rutaListaDestino: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  rutaListaOrigen: string

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

export class ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => PosicionDto)
  posicion: PosicionDto

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(5)
  @MaxLength(255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(10)
  @MaxLength(1000)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,+*@#"";:<>\s]+$/)
  descripcion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(NodoTipo)
  tipo: string
}
