import { ApiProperty } from '@nestjs/swagger'
import { IsEnum, IsNotEmpty, IsOptional, IsUUID } from 'class-validator'
import { TipoEvaluacion } from '../entity/decision.entity'

export class DecisionDto {
  @ApiProperty()
  @IsNotEmpty()
  entrada: { [key: string]: any }

  @ApiProperty()
  @IsOptional()
  respuesta: { [key: string]: any }

  @IsEnum({ entity: DecisionDto })
  tipo?: TipoEvaluacion

  @IsUUID()
  idTramitePaso?: string
}
