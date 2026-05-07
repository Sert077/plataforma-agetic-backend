import { ApiProperty } from '@nestjs/swagger'
import { IsOptional, IsUUID } from '@/common/validation'
import { ActualizarNodo } from './nodo.dto'

export class ActualizarNodoInicioDto extends ActualizarNodo {
  @ApiProperty()
  @IsOptional()
  @IsUUID()
  idFlujo?: string

  @ApiProperty()
  @IsOptional()
  id?: string
}
