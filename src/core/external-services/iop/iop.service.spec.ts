import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { IOPService } from './iop.service'
import { IOPRepository } from './iop.repository'
import { Messages } from '@/common/constants/response-messages'

describe('IOPService', () => {
  let service: IOPService
  let iopRepositorio: jest.Mocked<IOPRepository>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IOPService,
        {
          provide: IOPRepository,
          useValue: {
            buscarPorId: jest.fn(),
            crear: jest.fn(),
            actualizar: jest.fn(),
            buscarPorIdTramitePaso: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<IOPService>(IOPService)
    iopRepositorio = module.get(IOPRepository)
  })

  describe('obtenerPorId', () => {
    it('debe devolver un IOP si existe y no está usado', async () => {
      const mockIOP = { id: 'i1', metadata: {} }
      iopRepositorio.buscarPorId.mockResolvedValue(mockIOP as any)

      const result = await service.obtenerPorId('i1')

      expect(result).toEqual(mockIOP)
      expect(iopRepositorio.buscarPorId).toHaveBeenCalledWith('i1', undefined)
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      iopRepositorio.buscarPorId.mockResolvedValue(null)

      await expect(service.obtenerPorId('i1')).rejects.toThrow(
        NotFoundException
      )
    })

    it('debe lanzar NotFoundException si está usado', async () => {
      const mockIOP = { id: 'i1', metadata: { usado: true } }
      iopRepositorio.buscarPorId.mockResolvedValue(mockIOP as any)

      await expect(service.obtenerPorId('i1')).rejects.toThrow(
        new NotFoundException('Esta contrastación ya no es válido')
      )
    })
  })

  describe('crear', () => {
    it('debe crear un nuevo IOP', async () => {
      const dto = { nombre: 'IOP test' } as any
      iopRepositorio.crear.mockResolvedValue({ id: 'newIOP' } as any)

      const result = await service.crear(dto, 'user123')

      expect(result).toEqual({ id: 'newIOP' })
      expect(iopRepositorio.crear).toHaveBeenCalledWith(
        dto,
        'user123',
        undefined
      )
    })
  })

  describe('actualizar', () => {
    it('debe actualizar un IOP', async () => {
      const dto = { nombre: 'IOP actualizado' }
      iopRepositorio.actualizar.mockResolvedValue({ id: 'i1', ...dto } as any)

      const result = await service.actualizar('i1', dto as any, 'user123')

      expect(result).toEqual({ id: 'i1', ...dto })
      expect(iopRepositorio.actualizar).toHaveBeenCalledWith(
        'i1',
        dto,
        'user123',
        undefined
      )
    })
  })

  describe('obtenerPorIdTramitePaso', () => {
    it('debe devolver un IOP si existe', async () => {
      const mockIOP = { id: 'i1' }
      iopRepositorio.buscarPorIdTramitePaso.mockResolvedValue(mockIOP as any)

      const result = await service.obtenerPorIdTramitePaso('tp1')

      expect(result).toEqual(mockIOP)
      expect(iopRepositorio.buscarPorIdTramitePaso).toHaveBeenCalledWith(
        'tp1',
        undefined
      )
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      iopRepositorio.buscarPorIdTramitePaso.mockResolvedValue(null)

      await expect(service.obtenerPorIdTramitePaso('tp1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_IOP)
      )
    })
  })

  describe('optenerPorIdTramitePasoError', () => {
    it('debe llamar directamente al repositorio', async () => {
      const mockIOP = { id: 'i2' }
      iopRepositorio.buscarPorIdTramitePaso.mockResolvedValue(mockIOP as any)

      const result = await service.optenerPorIdTramitePasoError('tp2')

      expect(result).toEqual(mockIOP)
      expect(iopRepositorio.buscarPorIdTramitePaso).toHaveBeenCalledWith(
        'tp2',
        undefined
      )
    })
  })
})
