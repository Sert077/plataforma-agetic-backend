import { IsOptional } from 'class-validator'
import { IsNotEmpty, IsNumber, IsUUID } from '../../../common/validation'

export class CierreDto {
  @IsNumber()
  @IsOptional()
  profundidad?: number

  @IsOptional()
  @IsUUID()
  idAncestro?: string

  @IsNotEmpty()
  @IsUUID()
  idDescendiente: string

  @IsNotEmpty()
  @IsUUID()
  idRaiz: string
}
