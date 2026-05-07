import { ApiProperty } from '@nestjs/swagger'
import { IsObject, IsOptional, IsString } from '../../../../common/validation'
import { Transform } from 'class-transformer'

export class MotorSecretosDTO {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string

  @ApiProperty()
  @IsOptional()
  @IsObject()
  opciones: object
}
