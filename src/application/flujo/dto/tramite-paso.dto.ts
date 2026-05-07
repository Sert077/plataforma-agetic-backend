import { IsNotEmpty, IsString } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class ActualizarEstadoCustomDto {
  @ApiProperty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsNotEmpty()
  estadoCustom: string
}
