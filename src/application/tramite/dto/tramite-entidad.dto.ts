import { IsArray } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsUUID } from 'class-validator'

export class AsignacionAgenciaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  idTramiteCertificacion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  idAgencias: string[]
}
