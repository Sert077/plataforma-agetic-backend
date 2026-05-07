import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsString,
  ValidateIf,
  IsNumber,
} from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class MapeoDto {
  @ApiProperty({
    description: 'Puede ser string, number o boolean',
    type: [String, Number, Boolean],
    required: false,
  })
  @IsOptional()
  @ValidateIf((_, value) => typeof value === 'string')
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @ValidateIf((_, value) => typeof value === 'number')
  @IsNumber()
  @ValidateIf((_, value) => typeof value === 'boolean')
  @IsBoolean()
  origen: string | number | boolean

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  destino: string

  @IsOptional()
  @IsBoolean()
  estatico?: boolean

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsIn(['date', 'number', 'string', 'boolean', 'object'])
  tipoDestino?: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsIn(['date', 'number', 'string', 'boolean', 'object', 'array'])
  tipoOrigen?: string
}
