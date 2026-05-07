import { IsNotEmpty, IsString } from '@/common/validation'
import { IsOptional } from 'class-validator'

export class ForzarPasoDto {
  @IsNotEmpty()
  @IsString()
  tipo: string

  @IsOptional()
  body: any
}

export interface ForzarPasoIopNotificacion {
  respuestaPeticion?: { [key: string]: any }
  respuestaNotificacion: { [key: string]: any }
}
