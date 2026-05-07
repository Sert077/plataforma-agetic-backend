import { MaterialIconService } from './material-icon.service'
import { Order } from '@/common/constants'

describe('MaterialIconService', () => {
  let service: MaterialIconService

  beforeEach(() => {
    service = new MaterialIconService()
  })

  it('debe devolver todos los íconos sin filtros ni orden', async () => {
    const result = await service.obtenerListaIconos({
      limite: 10,
      saltar: 0,
      filtro: undefined,
      orden: undefined,
      descendente: false,
      sentido: Order.ASC,
      pagina: 1,
    })

    const [iconos, total] = result

    expect(Array.isArray(iconos)).toBe(true)
    expect(total).toBeLessThanOrEqual(10)
    expect(iconos[0]).toHaveProperty('nombre')
    expect(iconos[0]).toHaveProperty('ligature')
  })

  it('debe filtrar íconos por texto', async () => {
    const filtro = 'home'
    const result = await service.obtenerListaIconos({
      limite: 50,
      saltar: 0,
      filtro,
      orden: undefined,
      descendente: false,
      sentido: Order.ASC,
      pagina: 1,
    })

    const [iconos] = result
    expect(iconos.every((i) => i.nombre.toLowerCase().includes(filtro))).toBe(
      true
    )
  })

  it('debe ordenar íconos ASC', async () => {
    const result = await service.obtenerListaIconos({
      limite: 5,
      saltar: 0,
      filtro: undefined,
      orden: 'nombre',
      descendente: false,
      sentido: Order.ASC,
      pagina: 1,
    })

    const [iconos] = result
    const nombres = iconos.map((i) => i.nombre)
    const nombresOrdenados = [...nombres].sort()
    expect(nombres).toEqual(nombresOrdenados)
  })

  it('debe ordenar íconos DESC', async () => {
    const result = await service.obtenerListaIconos({
      limite: 5,
      saltar: 0,
      filtro: undefined,
      orden: 'nombre',
      descendente: true,
      sentido: Order.DESC,
      pagina: 1,
    })

    const [iconos] = result
    const nombres = iconos.map((i) => i.nombre)
    const nombresOrdenados = [...nombres].sort().reverse()
    expect(nombres).toEqual(nombresOrdenados)
  })

  it('debe aplicar paginación correctamente', async () => {
    const result1 = await service.obtenerListaIconos({
      limite: 2,
      saltar: 0,
      filtro: undefined,
      orden: 'nombre',
      descendente: false,
      sentido: Order.ASC,
      pagina: 1,
    })
    const result2 = await service.obtenerListaIconos({
      limite: 2,
      saltar: 2,
      filtro: undefined,
      orden: 'nombre',
      descendente: false,
      sentido: Order.ASC,
      pagina: 1,
    })

    const [page1] = result1
    const [page2] = result2

    // Que no sean los mismos elementos en ambas páginas
    expect(page1).not.toEqual(page2)
  })
})
