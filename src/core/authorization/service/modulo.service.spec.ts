import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { ModuloService } from './modulo.service'
import { ModuloRepository } from '../repository/modulo.repository'
import { Messages } from '@/common/constants/response-messages'
import { ModuloEstado } from '@/core/authorization/constant'

describe('ModuloService', () => {
  let service: ModuloService
  let moduloRepositorio: jest.Mocked<ModuloRepository>

  beforeEach(async () => {
    const mockModuloRepositorio = {
      listar: jest.fn(),
      obtenerModulosSubmodulos: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
      eliminar: jest.fn(),
      buscarPorId: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ModuloService,
        {
          provide: ModuloRepository,
          useValue: mockModuloRepositorio,
        },
      ],
    }).compile()

    service = module.get<ModuloService>(ModuloService)
    moduloRepositorio = module.get(ModuloRepository)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('debe estar definido', () => {
    expect(service).toBeDefined()
  })

  describe('listar', () => {
    it('debe listar módulos con paginación', async () => {
      moduloRepositorio.listar.mockResolvedValueOnce(['mod1'] as any)
      const result = await service.listar({} as any)
      expect(result).toEqual(['mod1'])
      expect(moduloRepositorio.listar).toHaveBeenCalledWith({})
    })
  })

  describe('listarTodo', () => {
    it('debe listar todos los módulos y submódulos', async () => {
      moduloRepositorio.obtenerModulosSubmodulos.mockResolvedValueOnce([
        'mod1',
      ] as any)
      const result = await service.listarTodo()
      expect(result).toEqual(['mod1'])
      expect(moduloRepositorio.obtenerModulosSubmodulos).toHaveBeenCalled()
    })
  })

  describe('crear', () => {
    it('debe crear un módulo', async () => {
      moduloRepositorio.crear.mockResolvedValueOnce({ id: '1' } as any)
      const result = await service.crear({ codigo: 'X' } as any, 'user1')
      expect(result).toEqual({ id: '1' })
      expect(moduloRepositorio.crear).toHaveBeenCalledWith(
        { codigo: 'X' },
        'user1'
      )
    })
  })

  describe('actualizar', () => {
    it('debe actualizar un módulo', async () => {
      moduloRepositorio.actualizar.mockResolvedValueOnce({ id: '1' } as any)
      const result = await service.actualizar(
        '1',
        { nombre: 'nuevo' } as any,
        'user1'
      )
      expect(result).toEqual({ id: '1' })
      expect(moduloRepositorio.actualizar).toHaveBeenCalledWith(
        '1',
        { nombre: 'nuevo' },
        'user1'
      )
    })
  })

  describe('eliminar', () => {
    it('debe eliminar un módulo', async () => {
      moduloRepositorio.eliminar.mockResolvedValueOnce({ affected: 1 } as any)
      const result = await service.eliminar('1')
      expect(result).toEqual({ affected: 1 })
      expect(moduloRepositorio.eliminar).toHaveBeenCalledWith('1')
    })
  })

  describe('activar', () => {
    it('debe activar un módulo si existe', async () => {
      moduloRepositorio.buscarPorId.mockResolvedValueOnce({ id: '1' } as any)
      moduloRepositorio.actualizar.mockResolvedValueOnce({} as any)

      const result = await service.activar('1', 'user1')

      expect(result).toEqual({ id: '1' })
      expect(moduloRepositorio.buscarPorId).toHaveBeenCalledWith('1')
      expect(moduloRepositorio.actualizar).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ estado: ModuloEstado.ACTIVE }),
        'user1'
      )
    })

    it('debe lanzar NotFoundException si el módulo no existe', async () => {
      moduloRepositorio.buscarPorId.mockResolvedValueOnce(null)

      await expect(service.activar('1', 'user1')).rejects.toThrow(
        new NotFoundException(Messages.EXCEPTION_DEFAULT)
      )
    })
  })

  describe('inactivar', () => {
    it('debe inactivar un módulo si existe', async () => {
      moduloRepositorio.buscarPorId.mockResolvedValueOnce({ id: '1' } as any)
      moduloRepositorio.actualizar.mockResolvedValueOnce({} as any)

      const result = await service.inactivar('1', 'user1')

      expect(result).toEqual({ id: '1' })
      expect(moduloRepositorio.buscarPorId).toHaveBeenCalledWith('1')
      expect(moduloRepositorio.actualizar).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ estado: ModuloEstado.INACTIVE }),
        'user1'
      )
    })

    it('debe lanzar NotFoundException si el módulo no existe', async () => {
      moduloRepositorio.buscarPorId.mockResolvedValueOnce(null)

      await expect(service.inactivar('1', 'user1')).rejects.toThrow(
        new NotFoundException(Messages.EXCEPTION_DEFAULT)
      )
    })
  })
})
