import { ApiProperty } from '@nestjs/swagger'

import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from '../../../common/validation'
import { Transform } from 'class-transformer'

export class EntidadDto {
  @ApiProperty({
    example:
      'AGENCIA DE GOBIERNO ELECTRÓNICO Y TECNOLOGIAS DE INFORMACION Y COMUNICACION ',
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,\s]+$/)
  @MinLength(1)
  @MaxLength(250)
  nombre: string

  @ApiProperty({ example: 'AGETIC' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,\s]+$/)
  @MinLength(1)
  @MaxLength(250)
  sigla: string

  @ApiProperty({ example: 'archivos/AGETIC.png' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  logo?: string

  @ApiProperty({ example: '123' })
  @IsOptional()
  @IsNumber()
  idEntidadGobBo?: number

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}

export class NuevaEntidadDto {
  @ApiProperty({
    example:
      'AGENCIA DE GOBIERNO ELECTRÓNICO Y TECNOLOGIAS DE INFORMACION Y COMUNICACION ',
  })
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,\s]+$/)
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(250)
  nombre: string

  @ApiProperty({ example: 'AGETIC' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,\s]+$/)
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(250)
  sigla: string

  @ApiProperty({ example: 'd05a6547-e8d1-441a-ae9d-d3dc959d14c8' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idEntidad: string
}

export class ActualizarEntidadDto {
  @ApiProperty({
    example:
      'AGENCIA DE GOBIERNO ELECTRÓNICO Y TECNOLOGIAS DE INFORMACION Y COMUNICACION ',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,\s]+$/)
  @MinLength(1)
  @MaxLength(250)
  nombre?: string

  @ApiProperty({ example: 'AGETIC' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ\-/().,\s]+$/)
  @MinLength(1)
  @MaxLength(250)
  sigla?: string

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}
