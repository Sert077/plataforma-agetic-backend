import { ApiProperty } from '@nestjs/swagger'
import { IsNumber, IsOptional, IsString } from '../../../../common/validation'
import { Transform } from 'class-transformer'

export class OtpSSHDTO {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  ip: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  usuario: string

  @IsOptional()
  @IsNumber()
  idOtpSsh?: number

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  data?: string
}
