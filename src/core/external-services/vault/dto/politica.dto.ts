import { ApiProperty } from '@nestjs/swagger'
import { IsOptional, IsString } from '../../../../common/validation'
import { Transform } from 'class-transformer'

export class PoliticaDTO {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  politica: string
}
