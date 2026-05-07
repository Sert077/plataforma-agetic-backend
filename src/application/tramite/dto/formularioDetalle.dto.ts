import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from '@/common/validation'
import { Transform } from 'class-transformer'

export class GuardarFormularioDetalleDto {
  @IsObject()
  @IsNotEmpty()
  formDetalle: any
}

export class EjecutarAccionDto {
  @IsEnum(['continuar', 'observar', 'rechazar'])
  accion: 'continuar' | 'observar' | 'rechazar'

  @IsOptional()
  @IsArray()
  observacion?: ObservacionDto[]

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo?: string
}

export class ObservacionDto {
  codigo: string
  valor: string
}
