import { IsNotEmpty, IsString } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'
import { NodoTipo } from '../constant'
import { IsIn } from 'class-validator'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'

export class PlantillaDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nombre: string

  idEntidad: string
  idNodo: string
}

export interface ActualizarPlantillaDto {
  nombre?: string
  estado?: string
}

export class FiltroPlantillaDto extends PaginacionQueryDto {
  @IsNotEmpty()
  @IsString()
  @IsIn([NodoTipo.DERIVADOR])
  tipo: string
}
