import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from '@/common/validation'
import { ApiProperty, PartialType } from '@nestjs/swagger'
import { TipoCredencial } from '../constants'
import { Transform } from 'class-transformer'
import { IsEnum, Length as NativeLength } from 'class-validator'

export class CrearCredencialDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(5, 255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(10, 1000)
  descripcion?: string

  @ApiProperty({
    example: 'S1EECLQE1A',
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @NativeLength(1, 2668, {
    message: 'La credencial debe tener entre 1 a 2000 caracteres',
  }) // Se limita a 2668 caracteres ya que es el equivalente en base64 de 2000 caracteres
  credencial: string

  @ApiProperty({ example: 'TOKEN' })
  @IsNotEmpty()
  @IsEnum(TipoCredencial)
  tipo: TipoCredencial

  contrasena?: string
  codigo?: string
}

export class CrearCertificadoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(5, 255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(10, 1000)
  descripcion?: string

  certificado?: any

  @ApiProperty({ example: 'CERTIFICADO' })
  @IsOptional()
  @IsEnum(TipoCredencial)
  tipo?: TipoCredencial

  @ApiProperty({
    example: 'S1EECLQE1A',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  contrasena?: string
}

export class CredencialDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(5, 255)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().\s]+$/)
  nombre: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Length(10, 1000)
  descripcion?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(2000)
  credencial: string

  idEntidad: string

  @ApiProperty({ example: 'TOKEN' })
  @IsNotEmpty()
  @IsEnum(TipoCredencial)
  tipo: TipoCredencial

  codigo: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  contrasena?: string
}

export class ActualizarCredencialDto extends PartialType(CrearCredencialDto) {}

export class ActualizarCertificadoDto extends PartialType(
  CrearCertificadoDto
) {}

export class ActualizarEstadoCredencialDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  estado: string
}
