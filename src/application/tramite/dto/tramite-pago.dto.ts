import { NotificacionDto } from '@/core/external-services/ppe/dto/notificacion.dto'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsString, IsUUID } from 'class-validator'

export class CrearTramitePagoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  id: string //Código de orden PPE

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoTransaccion: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  url: string

  @ApiProperty({
    example: 'PAGADO',
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estadoPpe: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsNotEmpty()
  @IsUUID()
  idTramitePaso: string
}

export class ActualizarTramitePagoDto {
  estadoPpe: string
  notificacion?: NotificacionDto
}
