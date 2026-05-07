import { NotFoundException } from '@nestjs/common'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

import { IsNotEmpty, IsUUID, IsArray } from '@/common/validation'
import { IsOptional } from 'class-validator'

export class CrearUsuarioDto {
  @ApiProperty({ example: 'cd65110f-7b35-496d-8196-3cc0ba66da3c' })
  @IsNotEmpty()
  @IsUUID()
  iop: string

  @ApiProperty({ example: ['cd65110f-7b35-496d-8196-3cc0ba66da3c'] })
  @IsNotEmpty()
  @IsUUID('4', { each: true })
  @Transform(({ value }) => {
    if (value.length === 0)
      throw new NotFoundException(`Se espera mínimamente un elemento`)
    return value
  })
  roles: Array<string>
}

export class CrearUsuarioPlataformaDto extends CrearUsuarioDto {}

export class CrearUsuarioEntidadUnidadDto extends CrearUsuarioDto {
  @ApiProperty({ example: ['cd65110f-7b35-496d-8196-3cc0ba66da3c'] })
  @IsNotEmpty()
  @IsUUID()
  idEntidad: string
}

export class CrearUsuarioAgenciaDto extends CrearUsuarioDto {
  @ApiProperty({ example: ['cd65110f-7b35-496d-8196-3cc0ba66da3c'] })
  @IsNotEmpty()
  @IsUUID()
  idEntidad: string

  @ApiProperty({ example: ['cd65110f-7b35-496d-8196-3cc0ba66da3c'] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  idsGrupos: string[]
}
