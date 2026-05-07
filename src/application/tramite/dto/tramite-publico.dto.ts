import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { IsOptional, IsString, MaxLength } from '@/common/validation'
import { Transform } from 'class-transformer'

export class PaginacionBusquedaPortalDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  @MaxLength(250)
  @Transform(({ value }) => (value ? value?.trim() : undefined))
  q: string
}

export class HabilitadosPortalQueryDto extends PaginacionQueryDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idEntidad: string
}

class ItemTramiteCategoriaDto {
  nombre: string
  imagen: string
}

export class ItemTramiteDto {
  id: string
  nombre: string
  descripcion: string
  entidad: string
  categorias: ItemTramiteCategoriaDto[]
  slug: string
  cantidadCertificaciones: number
  idFlujo: string
  rectificacion?: boolean
}

export class ItemEntidadDto {
  id: string
  denominacion: string
  sigla?: string
  logo?: string
  totalTramites: number
}
