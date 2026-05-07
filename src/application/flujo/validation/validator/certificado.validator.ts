import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  ValidateNested,
} from '@/common/validation'
import { Transform, Type } from 'class-transformer'
import { MapeoDto } from './comun.validator'

export class InformacionAdicionalDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  origen: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  destino: string
}

export class QRDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  informacionAdicional: MapeoDto[]

  @IsOptional()
  @IsBoolean()
  enlace: boolean
}

export class ValidarEntradaDatosCertificado {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}

export class ValidarDatosQR {
  @IsOptional()
  @ValidateNested()
  @Type(() => QRDto)
  qr: QRDto
}
