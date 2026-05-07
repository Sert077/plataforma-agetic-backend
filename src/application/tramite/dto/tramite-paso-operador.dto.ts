import {
  IsEnum,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
} from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { IsOptional } from 'class-validator'
import { TramitePasoOperadorEstado } from '../constants'
import { Transform } from 'class-transformer'

export class CrearTramitePasoOperadorDto {
  @ApiProperty({ example: '22396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idTramitePaso: string

  @ApiProperty({ example: '4a396d2b-0279-4be1-8062-3bd5a0036c31' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @IsUUID()
  idUsuarioRol: string

  @ApiProperty({ example: 'Por motivo de vacaciones se cambia de operador' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(1000)
  observacion?: string
}

export class ActualizarTramitePasoOperadorDto {
  @ApiProperty({
    example: 'Se ha cambiado el operador por motivo de vacaciones',
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(1000)
  observacion: string
}

export class ActualizarEstadoTramitePasoOperador {
  @ApiProperty({ example: TramitePasoOperadorEstado.ACTIVO })
  @IsNotEmpty()
  @IsEnum(TramitePasoOperadorEstado)
  estado: string
}
