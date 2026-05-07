import { ApiProperty } from '@nestjs/swagger'
import {
  IsBoolean,
  IsDate,
  IsOptional,
  IsString,
  IsUUID,
} from '../../../common/validation'
import { StatusBandejaTramitePaso } from '@/common/constants'
import { EstadoNodo, EstadoPago } from '../constants'
import { IsArray, IsNotEmpty } from 'class-validator'
import { ObservacionDto } from './formularioDetalle.dto'
import { Transform } from 'class-transformer'

export class CrearTramitePasoDto {
  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsUUID()
  idNodo: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsUUID()
  idTramiteCertificacion: string

  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estadoBandeja: StatusBandejaTramitePaso

  @IsOptional()
  @IsString()
  estadoEditable?: string | EstadoNodo

  @IsOptional()
  @IsBoolean()
  esReintento?: boolean

  @IsOptional()
  @IsString()
  cite?: string

  @IsOptional()
  @IsString()
  idPasoPisado?: string

  @IsOptional()
  @IsDate()
  fechaInicioAtencion?: Date | null
}

export class ActualizarTramitePasoDto {
  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsUUID()
  @IsOptional()
  idNodo?: string

  @ApiProperty({
    example: '0462bd6b-b6bd-452d-8979-3b757b08477b',
  })
  @IsUUID()
  @IsOptional()
  idTramiteCertificacion?: string

  hash?: string

  estado?: string

  accion?: string

  estadoBandeja?: StatusBandejaTramitePaso

  estadoEditable?: string | EstadoPago

  idUsuarioRol?: string | null

  idGrupo?: string

  cite?: string

  esReintento?: boolean

  estadoCustom?: string

  idPasoPisado?: string

  metadata?: object

  fechaInicioAtencion?: Date | null

  fechaConclusionAtencion?: Date | null
}

export class ObservarTramitePasoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  observacion: ObservacionDto[]

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  tipo: string
}
