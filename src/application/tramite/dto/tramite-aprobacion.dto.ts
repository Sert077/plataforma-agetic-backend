import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator'

export class CrearTramiteAprobacionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  uuidDocumento: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idTramiteArchivo: string
}

export class ActualizarTramiteAprobacionDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  transaccionId: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoOperacion: string

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  observacion: string

  @ApiProperty({
    example: 'APROBADO',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado: string
}
