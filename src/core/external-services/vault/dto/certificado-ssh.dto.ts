import { ApiProperty } from '@nestjs/swagger'
import { IsNumber, IsOptional, IsString } from '../../../../common/validation'
import { Transform } from 'class-transformer'

export class CertificadoSSHDTO {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  clavePublica: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  ttl: string

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  certificadoFirmado?: string

  @IsOptional()
  @IsNumber()
  idcertificadoSsh?: number

  @IsOptional()
  @IsNumber()
  idClienteSsh?: number

  @IsOptional()
  @IsNumber()
  idCaSsh?: number
}
