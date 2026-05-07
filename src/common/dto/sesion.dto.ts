import { ApiProperty } from '@nestjs/swagger'

import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from '../../common/validation'
import { Transform } from 'class-transformer'

export class SesionDto {
  @ApiProperty({ example: 'd05a6547-e8d1-441a-ae9d-d3dc959d14c8' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idRol: string

  @ApiProperty({ example: 'd05a6547-e8d1-441a-ae9d-d3dc959d14c8' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idEntidad?: string

  @ApiProperty({ example: 'ADMINISTRADO PLATAFORMA' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombreRol: string

  @ApiProperty({ example: 'd05a6547-e8d1-441a-ae9d-d3dc959d14c8' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  usuarioAuditoria: string

  constructor(
    idRol: string,
    nombreRol: string,
    usuarioAuditoria: string,
    idEntidad?: string
  ) {
    this.idRol = idRol
    this.nombreRol = nombreRol
    this.usuarioAuditoria = usuarioAuditoria
    this.idEntidad = idEntidad
  }
}

export class SesionEntidadDto extends SesionDto {
  @ApiProperty({ example: 'd05a6547-e8d1-441a-ae9d-d3dc959d14c8' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idEntidad: string

  constructor(
    idRol: string,
    nombreRol: string,
    usuarioAuditoria: string,
    idEntidad: string
  ) {
    super(idRol, nombreRol, usuarioAuditoria, idEntidad)
  }
}
