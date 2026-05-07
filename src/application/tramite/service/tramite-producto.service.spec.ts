import { Test, TestingModule } from '@nestjs/testing'
import { TramiteProductoRepository } from '../repository/tramite-producto.repository'
import { TramiteProductoService } from './tramite-producto.service'

describe('TramiteProductoService', () => {
  let service: TramiteProductoService
  let repository: any

  beforeEach(async () => {
    repository = {
      crearProductos: jest.fn(),
      listarPorIdTramitePaso: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteProductoService,
        { provide: TramiteProductoRepository, useValue: repository },
      ],
    }).compile()

    service = module.get<TramiteProductoService>(TramiteProductoService)
  })

  it('debe crear productos correctamente', async () => {
    // Simula la respuesta del repositorio
    repository.crearProductos.mockResolvedValue(['producto1', 'producto2'])
    const result = await service.crearProductos(
      [{ nombre: 'prod' }] as any,
      'pasoId',
      'usuario'
    )
    expect(result).toEqual(['producto1', 'producto2'])
    expect(repository.crearProductos).toHaveBeenCalledWith(
      [{ nombre: 'prod' }],
      'pasoId',
      'usuario',
      undefined
    )
  })

  it('debe listar productos por idTramitePaso correctamente', async () => {
    // Simula la respuesta del repositorio
    repository.listarPorIdTramitePaso.mockResolvedValue(['productoA'])
    const result = await service.listarPorIdTramitePaso('pasoId')
    expect(result).toEqual(['productoA'])
    expect(repository.listarPorIdTramitePaso).toHaveBeenCalledWith(
      'pasoId',
      undefined
    )
  })
})
