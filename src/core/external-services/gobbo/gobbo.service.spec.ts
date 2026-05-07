import { Test, TestingModule } from '@nestjs/testing'
import { HttpService } from '@nestjs/axios'
import { of, throwError } from 'rxjs'
import { GobBoService } from './gobbo.service'
import { ExternalServiceException } from '../../../common/exceptions'

describe('GobBoService', () => {
  let service: GobBoService
  let httpService: jest.Mocked<HttpService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GobBoService,
        {
          provide: HttpService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<GobBoService>(GobBoService)
    httpService = module.get(HttpService)
  })

  describe('obtenerCategorias', () => {
    it('debe devolver lista de categorias', async () => {
      httpService.get.mockReturnValue(
        of({ data: { datos: [{ id: 1, nombre: 'Cat1' }] } } as any)
      )

      const result = await service.obtenerCategorias()

      expect(result).toEqual([{ id: 1, nombre: 'Cat1' }])
      expect(httpService.get).toHaveBeenCalledWith('/publico/categorias')
    })

    it('debe lanzar ExternalServiceException en error', async () => {
      httpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 500, data: 'error' } }))
      )

      await expect(service.obtenerCategorias()).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('obtenerEntidades', () => {
    it('debe devolver lista de entidades', async () => {
      httpService.get.mockReturnValue(
        of({ data: { datos: [{ id: 1, nombre: 'Entidad1' }] } } as any)
      )

      const result = await service.obtenerEntidades()
      expect(result).toEqual([{ id: 1, nombre: 'Entidad1' }])
      expect(httpService.get).toHaveBeenCalledWith('/publico/entidades')
    })

    it('debe devolver una excepción en caso de error del servicio', async () => {
      httpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 500, data: 'error' } }))
      )

      await expect(service.obtenerEntidades()).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('obtenerEntidad', () => {
    it('debe devolver una entidad por id', async () => {
      httpService.get.mockReturnValue(
        of({ data: { datos: { id: 1, nombre: 'Entidad1' } } } as any)
      )

      const result = await service.obtenerEntidad(1)
      expect(result).toEqual({ id: 1, nombre: 'Entidad1' })
      expect(httpService.get).toHaveBeenCalledWith('/publico/entidades/1')
    })

    it('debe devolver una excepción en caso de error del servicio', async () => {
      httpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 500, data: 'error' } }))
      )

      await expect(service.obtenerEntidad(123)).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('obtenerTramitesPorSoloEntidad', () => {
    it('debe devolver tramites y total', async () => {
      httpService.get.mockReturnValue(
        of({ data: { datos: [{ id: 1 }], total: 10 } } as any)
      )

      const result = await service.obtenerTramitesPorSoloEntidad(5)
      expect(result).toEqual({ tramites: [{ id: 1 }], total: 10 })
      expect(httpService.get).toHaveBeenCalledWith(
        '/publico/tramites?idEntidad=5'
      )
    })

    it('debe devolver una excepción en caso de error del servicio', async () => {
      httpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 500, data: 'error' } }))
      )

      await expect(service.obtenerTramitesPorSoloEntidad(123)).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('obtenerTramitesPorEntidad', () => {
    it('debe devolver tramites y total con filtros', async () => {
      const params = { idEntidad: 2, tipoTramite: 'T', limite: 10, pagina: 1 }
      httpService.get.mockReturnValue(
        of({ data: { datos: [{ id: 99 }], total: 1 } } as any)
      )

      const result = await service.obtenerTramitesPorEntidad(params as any)
      expect(result).toEqual({ tramites: [{ id: 99 }], total: 1 })
      expect(httpService.get).toHaveBeenCalledWith(
        `/publico/tramites?idEntidad=2&tipoTramite=T&limite=10&pagina=1`
      )
    })

    it('debe devolver una excepción en caso de error del servicio', async () => {
      const params = { idEntidad: 2, tipoTramite: 'T', limite: 10, pagina: 1 }
      httpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 500, data: 'error' } }))
      )

      await expect(
        service.obtenerTramitesPorEntidad(params as any)
      ).rejects.toThrow(ExternalServiceException)
    })
  })

  describe('obtenerTramiteDetalle', () => {
    it('debe devolver detalle de un tramite', async () => {
      httpService.get.mockReturnValue(
        of({ data: { datos: { id: 7, nombre: 'Tramite1' } } } as any)
      )

      const result = await service.obtenerTramiteDetalle(7)
      expect(result).toEqual({ id: 7, nombre: 'Tramite1' })
      expect(httpService.get).toHaveBeenCalledWith('/publico/tramites/7')
    })

    it('debe devolver una excepción en caso de error del servicio', async () => {
      httpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 500, data: 'error' } }))
      )

      await expect(service.obtenerTramiteDetalle(123)).rejects.toThrow(
        ExternalServiceException
      )
    })
  })
})
