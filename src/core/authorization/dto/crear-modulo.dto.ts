import {
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  ValidateNested,
} from '@/common/validation'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { Transform, Type } from 'class-transformer'
import { ApiProperty } from '@nestjs/swagger'

export class PropiedadesDto {
  @ApiProperty({ example: 'dashboard' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  icono?: string

  @ApiProperty({ example: 'Módulo de estadísticas' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  descripcion?: string

  @ApiProperty({ example: 7 })
  @IsNumber()
  orden: number
}

export class CrearModuloDto {
  id: string
  @ApiProperty({ example: 'Estadísticas' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  label: string

  @ApiProperty({ example: '/admin/estadisticas' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  url: string

  @ApiProperty({ example: 'Estadísticas' })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  nombre: string

  @ApiProperty()
  @ValidateNested()
  @Type(() => PropiedadesDto)
  propiedades: PropiedadesDto

  @IsOptional()
  @IsNumberString()
  idModulo?: string

  @ApiProperty({ example: 'ACTIVO' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estado?: string
}

export class FiltroModuloDto extends PaginacionQueryDto {
  readonly seccion?: boolean
}
