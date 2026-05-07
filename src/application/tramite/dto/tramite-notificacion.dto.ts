import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsNumber, IsOptional, IsUUID } from 'class-validator'

export class TramiteNotificacionDto {
  @ApiProperty()
  @IsOptional()
  notificacion?: { [key: string]: any }

  @ApiProperty()
  @IsOptional()
  urlRedireccion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  tiempoEspera: number

  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idTramitePaso: string
}
