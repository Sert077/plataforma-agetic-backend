import { IsArray, IsOptional, ValidateNested } from '@/common/validation'
import { Type } from 'class-transformer'
import { MapeoDto } from './comun.validator'

export class ValidarEntradaDatosIop {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapeoDto)
  mapeoConfig: MapeoDto[]
}
