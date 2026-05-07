import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'

export class FiltrosPoliticasDto extends PaginacionQueryDto {
  readonly aplicacion?: string
}
