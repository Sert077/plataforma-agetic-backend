import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsUUID, ValidateNested } from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { ConexionTipo } from '../constant'

export class MarkerEndDto {
  @ApiProperty({ example: 'arrowClosed' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  type: string
}

export class MetadataDto {
  @ApiProperty({ example: true })
  @IsOptional()
  @IsBoolean()
  animacion: boolean

  @ApiProperty({ example: MarkerEndDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => MarkerEndDto)
  markerEnd: MarkerEndDto
}

export class CrearConexionDto {
  @ApiProperty({ example: 'f6d9821f-1c10-4211-9515-a571c0e0b7c9' })
  @IsOptional()
  @IsUUID()
  idNodo?: string

  @ApiProperty({ example: 'a6b9821f-1c10-4211-9515-a571c0e0b7c9' })
  @IsNotEmpty()
  @IsUUID()
  destino: string

  @ApiProperty({ example: 'CONTINUAR' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(ConexionTipo)
  tipo: string

  @ApiProperty({ example: 'b6d9821f-1c10-4211-9515-a571c0e0b7c9' })
  @IsOptional()
  @IsUUID()
  id?: string

  @ApiProperty({ example: MetadataDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => MetadataDto)
  metadata?: MetadataDto
}

export class ActualizarConexionDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsEnum(ConexionTipo)
  tipo?: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}
