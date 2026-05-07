import { IsNotEmpty, IsOptional } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'

export class NotificacionMultipleDto {
  @ApiProperty()
  @IsNotEmpty()
  aceptado: boolean

  @ApiProperty()
  @IsNotEmpty()
  verificado: boolean

  @ApiProperty()
  @IsNotEmpty()
  uuidSolicitud: string

  @ApiProperty()
  @IsNotEmpty()
  nroDocumento: string

  @ApiProperty()
  @IsNotEmpty()
  fechaHoraSolicitud: string

  @ApiProperty()
  @IsNotEmpty()
  documentos: NotificacionDocumentoDto[]
}

export class NotificacionDocumentoDto {
  @ApiProperty()
  @IsNotEmpty()
  introducido: boolean

  @ApiProperty()
  @IsNotEmpty()
  mensaje: string

  @ApiProperty()
  @IsNotEmpty()
  hashDatos: string

  @ApiProperty()
  @IsNotEmpty()
  uuidDocumento: string

  @ApiProperty()
  @IsOptional()
  transactionId: string

  @ApiProperty()
  @IsOptional()
  codigoOperacion: string
}
