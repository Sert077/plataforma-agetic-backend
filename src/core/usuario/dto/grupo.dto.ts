import { GrupoEstado } from '@/application/flujo/constant'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from '@/common/validation'
import { ApiProperty, PartialType } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsArray, IsEnum } from 'class-validator'

export class GrupoDto {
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
  descripcion?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  idEntidad: string
}

export class CrearGrupoDto {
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
  descripcion?: string

  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  idUsuarios: string[]
}

export class ActualizarGrupoDto extends PartialType(CrearGrupoDto) {}

export class ActualizarEstadoGrupoDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado: string
}

export class GrupoUuidDto {
  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsUUID()
  idGrupo: string
}

export class GrupoNombreDto {
  @ApiProperty({ example: 'SOLICITANTE' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  nombreGrupo: string
}

export class FiltroGrupoDto extends PaginacionQueryDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion?: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(GrupoEstado)
  estado?: string
}
