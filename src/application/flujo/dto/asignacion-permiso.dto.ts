import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { TipoAsignacionPermisoEnum } from '../constant'
import { IsJsonObject } from '@/common/validation/json-object.validator'
import { Transform } from 'class-transformer'
export class CrearAsignacionPermisoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(TipoAsignacionPermisoEnum)
  tipo: string

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  idUsuarios?: string[]

  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  idGrupo: string

  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  idNodo: string

  @ApiProperty()
  @IsNotEmpty()
  @IsJsonObject({ message: 'Permisos debe ser un objeto JSON válido' })
  permisos: { [key: string]: any }
}

export class ActualizarAsignacionPermisoDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(TipoAsignacionPermisoEnum)
  tipo?: string

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idGrupo?: string

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idNodo?: string

  @IsOptional()
  permisos?: { [key: string]: any }

  @IsOptional()
  estado?: string
}

export class PermisoUuidoDto {
  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsUUID()
  idPermiso: string
}
