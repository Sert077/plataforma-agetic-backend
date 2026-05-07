import { NotFoundException } from '@nestjs/common'
import { ApiProperty } from '@nestjs/swagger'
import { Transform, Type } from 'class-transformer'
import { IsEnum, IsObject, isUUID, Matches } from 'class-validator'
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from '../../../common/validation'
import { TramiteEstado } from '../constants'

export class TramiteDto {
  @ApiProperty({ example: 'TRAMITE' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MinLength(1)
  @MaxLength(1000)
  nombre: string

  @ApiProperty({ example: 'Descripción trámite' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MaxLength(2000)
  descripcion?: string

  @ApiProperty({ example: 'TC-I' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MaxLength(30)
  sigla?: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idCatalogoTramite: string

  estado?: string

  idEntidad?: string
}

export class CrearTramiteDto {
  @ApiProperty({ example: 'TRAMITE' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MinLength(1)
  @MaxLength(1000)
  nombre: string

  @ApiProperty({ example: 'Descripción trámite' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MaxLength(2000)
  descripcion?: string

  @ApiProperty({ example: 'TC-I' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MaxLength(30)
  sigla?: string

  idCatalogoTramite?: string

  estado?: string

  idEntidad?: string
}

export class HomologarTramiteDto {
  @ApiProperty({ example: 'TRAMITE' })
  @IsNotEmpty()
  @IsBoolean()
  modificar: boolean

  @ApiProperty({
    example: 'd34d1878-62fc-4f57-bd73-fde39d17656d',
  })
  @IsNotEmpty()
  @IsUUID()
  idCatalogoTramite: string
}

export class HabilitarTramiteDto {
  @ApiProperty({ example: ['ef72d31b-68fd-4a27-a969-30a9fa580120'] })
  @IsNotEmpty()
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
  @IsArray()
  idsTramites: string[]

  @ApiProperty({ example: 'ef72d31b-68fd-4a27-a969-30a9fa580120' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idEntidad: string
}

export class ActualizarTramiteDto {
  @ApiProperty({ example: 'TRAMITE' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MinLength(1)
  @MaxLength(1000)
  nombre?: string

  @ApiProperty({ example: 'Descripción trámite' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MaxLength(2000)
  descripcion?: string

  @ApiProperty({ example: 'TC-I' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MaxLength(30)
  sigla?: string

  @ApiProperty({ example: 'INACTIVO', enum: TramiteEstado })
  @IsEnum(TramiteEstado)
  @IsOptional()
  estado?: string

  @IsOptional()
  @IsObject()
  metadata?: object
}

export class ActualizarDto {
  @ApiProperty({ example: 'TRAMITE' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MinLength(1)
  @MaxLength(1000)
  nombre?: string

  @ApiProperty({ example: 'Descripción trámite' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MaxLength(2000)
  descripcion?: string

  @ApiProperty({ example: 'TC-I' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @Matches(/^[A-Za-zÑñ0-9áéíóúÁÉÍÓÚ°*\-/().,\s]+$/)
  @MaxLength(30)
  sigla?: string

  @IsOptional()
  @IsObject()
  metadata?: object
}

export class BodyConfigurarTramiteDto {
  @ApiProperty({ example: 'AGETIC/UNIDAD' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MinLength(1)
  @MaxLength(50)
  cite: string

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  vigencia: number
}
