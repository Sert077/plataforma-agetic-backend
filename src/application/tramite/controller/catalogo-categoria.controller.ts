import { BaseController } from '@/common/base'
import { Controller, Get, UseGuards } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { CatalogoCategoriaService } from '../service/catalogo-categoria.service'
import { ThrottlerGuard } from '@nestjs/throttler'

@ApiTags('Catálogo de Categorías')
@UseGuards(ThrottlerGuard)
@Controller('catalogo-categorias')
export class CatalogoCategoriaController extends BaseController {
  constructor(
    private readonly catalogoCategoriaService: CatalogoCategoriaService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'Sincroniza el catálogo categorías de Gob.bo',
  })
  @Get('/sincronizar')
  async sincronizarCategorias() {
    const idUsuarioAuditoria = 'b4e6cc2e-8180-477e-a773-fcd251c29b0d'
    const resultado =
      await this.catalogoCategoriaService.sincronizarCategorias(
        idUsuarioAuditoria
      )
    return resultado
  }
}
