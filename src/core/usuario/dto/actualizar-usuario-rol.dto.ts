import { Transform, Type } from 'class-transformer'
import { NotFoundException } from '@nestjs/common'
import { ApiProperty } from '@nestjs/swagger'
import { IsIn, IsString, isUUID } from 'class-validator'

import { PersonaDto as Persona } from './persona.dto'
import {
  CorreoLista,
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  ValidateIf,
  ValidateNested,
} from '@/common/validation'

export class ActualizarUsuarioRolDto {
  @IsNotEmpty()
  @IsEmail()
  @CorreoLista()
  @ApiProperty({ example: 'agepic@mail.com' })
  @ValidateIf((o) => !o.roles)
  correoElectronico?: string

  @ApiProperty({ example: Persona })
  @ValidateNested()
  @Type(() => Persona)
  persona: Persona

  @ApiProperty({ example: ['eafd615f-b493-40d4-8b25-682010aa6495'] })
  @IsNotEmpty()
  @IsArray()
  @ValidateIf((o) => !o.correoElectronico)
  @Transform(({ value }) => {
    for (const item of value) {
      const esUuid = isUUID(item)
      if (!esUuid) {
        throw new NotFoundException(`El valor ${item} no es uuid`)
      }
    }
    return value
  })
  roles: Array<string>

  @ApiProperty({ example: 'cd65110f-7b35-496d-8196-3cc0ba66da3c' })
  @IsOptional()
  @IsUUID()
  idEntidad?: string

  @ApiProperty({ example: ['cd65110f-7b35-496d-8196-3cc0ba66da3c'] })
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  idsGrupos?: string[]

  @IsOptional()
  ciudadaniaDigital?: boolean

  @IsOptional()
  estado?: string
}

export class ActualizarAdminPlataformaRolDto {
  @IsNotEmpty()
  @IsEmail()
  @CorreoLista()
  @ApiProperty({ example: 'agepic@mail.com' })
  @ValidateIf((o) => !o.roles)
  correoElectronico?: string

  @ApiProperty({ example: Persona })
  @ValidateNested()
  @Type(() => Persona)
  persona: Persona

  @ApiProperty({ example: ['eafd615f-b493-40d4-8b25-682010aa6495'] })
  @IsNotEmpty()
  @IsArray()
  @ValidateIf((o) => !o.correoElectronico)
  @Transform(({ value }) => {
    if (value.length === 0)
      throw new NotFoundException(`Se espera mínimamente un elemento`)
    for (const item of value) {
      const esUuid = isUUID(item)
      if (!esUuid) {
        throw new NotFoundException(`El valor ${item} no es uuid`)
      }
    }
    return value
  })
  roles: Array<string>

  @IsOptional()
  ciudadaniaDigital?: boolean

  @IsOptional()
  estado?: string
}

class PersonaDto {
  @ApiProperty({ example: 'M' })
  @IsOptional()
  @IsString()
  @IsIn(['M', 'F'], { message: 'El genero debe ser M o F' })
  @Transform(({ value }) => (value ? value.trim() : value))
  genero?: string
}

export class ActualizarUsuarioDto {
  @ApiProperty({ example: PersonaDto })
  @ValidateNested()
  @Type(() => PersonaDto)
  persona: PersonaDto

  @ApiProperty({ example: ['eafd615f-b493-40d4-8b25-682010aa6495'] })
  @IsNotEmpty()
  @IsArray()
  @IsUUID('4', { each: true })
  @Transform(({ value }) => {
    if (value.length === 0)
      throw new NotFoundException(`Se espera mínimamente un elemento`)
    return value
  })
  roles: Array<string>
}

export class ActualizarUsuarioPlataformaDto extends ActualizarUsuarioDto {}

export class ActualizarUsuarioEntidadUnidadDto extends ActualizarUsuarioDto {
  @ApiProperty({ example: ['cd65110f-7b35-496d-8196-3cc0ba66da3c'] })
  @IsNotEmpty()
  @IsUUID()
  idEntidad: string
}

export class ActualizarUsuarioAgenciaDto extends ActualizarUsuarioDto {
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
