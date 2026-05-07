import { BaseService } from '@/common/base'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { Injectable } from '@nestjs/common'
import Iconos from '../../../application/parametro/iconify-icons-list.json'
import { RespuestaIcono } from '../../entidad/interface/icono.interface'
@Injectable()
export class MaterialIconService extends BaseService {
  constructor() {
    super()
  }

  async obtenerListaIconos(
    paginacionQueryDto: PaginacionQueryDto
  ): Promise<[RespuestaIcono[], number]> {
    const { limite, saltar, filtro, orden, sentido } = paginacionQueryDto

    const iconosFiltrados = Object.entries(Iconos.categories).flatMap(
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      ([category, items]) =>
        items
          .filter(
            (item) =>
              !filtro || item.toLowerCase().includes(filtro.toLowerCase())
          )
          .map((item) => ({
            nombre: item.replace(/-/g, ' '),
            ligature: `solar:${item}`,
          }))
    )

    if (orden) {
      iconosFiltrados.sort((a, b) => {
        if (sentido === 'ASC') {
          return a[orden].localeCompare(b[orden])
        } else {
          return b[orden].localeCompare(a[orden])
        }
      })
    }

    const iconosPaginados = iconosFiltrados.slice(saltar, saltar + limite)

    return await [iconosPaginados, iconosPaginados.length]
  }
}
