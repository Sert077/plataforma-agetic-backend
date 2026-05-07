import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsUUID } from '@/common/validation'

export class IOPDto {
  @ApiProperty()
  @IsNotEmpty()
  servicio: string

  @ApiProperty()
  @IsNotEmpty()
  endpoint: string

  @ApiProperty()
  @IsNotEmpty()
  entrada: { [key: string]: any }

  @ApiProperty()
  @IsOptional()
  respuesta?: { [key: string]: any }

  @ApiProperty()
  @IsOptional()
  metadata?: { [key: string]: any }

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idTramitePaso?: string
}
