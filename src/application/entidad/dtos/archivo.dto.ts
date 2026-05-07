import { ApiProperty } from '@nestjs/swagger'

import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from '../../../common/validation'
import { Transform } from 'class-transformer'

export class ArchivoDto {
  @ApiProperty({ example: 'archivo' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty({ example: 'pdf, jpg, etc' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @ApiProperty({ example: 'image/png, image/jpg, etc' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  mimetype: string

  @ApiProperty({ example: true })
  @IsNotEmpty()
  @IsBoolean()
  temporal: boolean

  @ApiProperty({ example: 'd05a6547-e8d1-441a-ae9d-d3dc959d14c8' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idEntidad: string

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}

export class TramiteArchivoRespaldoDto {
  @ApiProperty({ example: 'd05a6547-e8d1-441a-ae9d-d3dc959d14c8' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idTramitePaso: string

  @ApiProperty({ example: 'd05a6547-e8d1-441a-ae9d-d3dc959d14c8' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idTramiteCertificacion: string
}

export interface ArchivoBase64 {
  originalname: string
  type: string
  typefile: string
  base64: string
  id?: string
  estado?: string
  idTramitePaso?: string
  firmado?: boolean
}
