import { IsNotEmpty, IsOptional } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { IsEnum, IsUUID, MaxLength } from 'class-validator'
import { ParametroUnidadEstado } from '../constant'

export class CrearParametroUnidadDto {
  @ApiProperty({ example: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b' })
  @IsOptional()
  @IsUUID()
  id?: string

  @ApiProperty({ example: 'Código' })
  @IsNotEmpty()
  @MaxLength(75)
  nombre: string

  @ApiProperty({ example: 'IT-551' })
  @IsNotEmpty()
  @MaxLength(75)
  valor: string

  @ApiProperty({ example: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b' })
  @IsNotEmpty()
  @IsUUID()
  idParametro: string

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsEnum(ParametroUnidadEstado)
  estado?: string

  @ApiProperty({ example: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b' })
  @IsOptional()
  @IsUUID()
  idUnidad?: string
}

export class RespuestaCrearParametroDto {
  @ApiProperty({ example: '1' })
  @IsNotEmpty()
  id: string
}
