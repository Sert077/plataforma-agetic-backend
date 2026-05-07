import { ApiProperty } from '@nestjs/swagger'

import { IsOptional } from 'class-validator'
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from '../../../common/validation'
import { TipoFormulario } from '../constants'
import { Transform, Type } from 'class-transformer'
import { TipoVersion } from '@/application/flujo/constant'
import { FormularioEstructuraDto } from './formulario-estructura.dto'
import { RefDto } from './cifrado.dto'

export class VigenciaDto {
  @ApiProperty()
  @IsNotEmpty()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(0)
  @Max(10)
  anos: number

  @ApiProperty()
  @IsNotEmpty()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(0)
  @Max(11)
  meses: number

  @ApiProperty()
  @IsNotEmpty()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(0)
  @Max(29)
  dias: number
}

export class CrearFormularioDto {
  @ApiProperty({
    description:
      'Nombre que solo puede contener letras, números, espacios, guiones, paréntesis, puntos y barras.',
    minLength: 5,
    maxLength: 255,
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(5, 255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre: string

  @ApiProperty({
    description:
      'Descripción que solo puede contener letras, números, espacios, guiones, paréntesis, puntos y barras.',
    minLength: 10,
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(10, 1000)
  @Matches(/^[A-Za-zÑñ0-9\-/()+*@#áéíóúÁÉÍÓÚ\s.,;:<>"']+$/)
  descripcion?: string

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @Length(3, 15)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/]+$/)
  codigoFormulario: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(TipoFormulario)
  tipo: string

  @ApiProperty()
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => FormularioEstructuraDto)
  cuerpo: FormularioEstructuraDto

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/]+$/)
  cite: string

  @ValidateNested()
  @Type(() => VigenciaDto)
  vigencia?: VigenciaDto

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigo?: string

  servicios?: string[]

  metadata?: Record<string, any>
}

export class FormularioDto {
  @ApiProperty()
  @IsNotEmpty()
  hash: string

  @ApiProperty({
    description:
      'Nombre que solo puede contener letras, números, espacios, guiones, paréntesis, puntos y barras.',
    minLength: 5,
    maxLength: 255,
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(5, 255)
  @Matches(/^[A-Za-zÑñ0-9\-/().\s]+$/)
  nombre: string

  @ApiProperty({
    description:
      'Descripción que solo puede contener letras, números, espacios, guiones, paréntesis, puntos y barras.',
    minLength: 5,
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(5, 1000)
  descripcion?: string

  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  @Length(3, 15)
  codigoFormulario: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(TipoFormulario)
  tipo: string

  @ApiProperty()
  @IsNotEmpty()
  codigo: string

  idEntidad: string

  @ApiProperty()
  @IsOptional()
  estado?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  cite: string

  @ValidateNested()
  @Type(() => VigenciaDto)
  vigencia?: VigenciaDto

  servicios?: string[]

  metadata: Record<string, any>
}

export class FormularioCompletoDto extends FormularioDto {
  id: string
  contenedor: FormularioEstructuraDto
}

export class PeticionAccionDto {
  @ApiProperty()
  @IsOptional()
  parametros?: any

  @ApiProperty()
  @IsOptional()
  parametrosRuta?: any

  @ApiProperty()
  @IsNotEmpty()
  body: any

  ref?: RefDto
}

export class PeticionOpcionesDto {
  @ApiProperty()
  @IsOptional()
  parametros?: any

  @ApiProperty()
  @IsOptional()
  parametrosRuta?: any

  ref?: RefDto
}

export class PublicarFormularioDto {
  @ApiProperty({
    example: 'MAYOR',
    enum: TipoVersion,
  })
  @IsEnum(TipoVersion)
  @IsNotEmpty()
  tipoVersion: TipoVersion
}
