import { IsArray, IsNotEmpty, IsString } from '@/common/validation'
import { Transform } from 'class-transformer'

export class MensajeriaSendDto {
  @IsNotEmpty()
  @IsArray()
  para: string[]

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  asunto: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  contenido: string
}
