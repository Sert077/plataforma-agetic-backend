import { ApiProperty } from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from '../../../../common/validation'
import { Transform } from 'class-transformer'

export class SecretoDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  motorSecreto: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  ruta: string

  @ApiProperty()
  @IsOptional()
  @IsObject()
  secreto?: object

  @ApiProperty()
  @IsOptional()
  @IsObject()
  campo?: string
}
