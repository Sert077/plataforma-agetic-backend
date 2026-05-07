import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { RolService } from './rol.service'
import { RolRepository } from '../repository/rol.repository'
import { Messages } from '@/common/constants/response-messages'
import { RolEstado } from '@/core/authorization/constant'

describe('RolService', () => {
  let service: RolService
  let rolRepositorio: jest.Mocked<RolRepository>

  beforeEach(async () => {
    const mockRolRepositorio = {
      listar: jest.fn(),
      listarTodos: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
      buscarPorId: jest.fn(),
      buscarPorNombreRol: jest.fn(),
      buscarPorIdEntidad: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolService,
        {
          provide: RolRepository,
          useValue: mockRolRepositorio,
        },
      ],
    }).compile()

    service = module.get<RolService>(RolService)
    rolRepositorio = module.get(RolRepository)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('debe estar definido', () => {
    expect(service).toBeDefined()
  })

  describe('listar', () => {
    it('debe listar roles por idSuperior', async () => {
      rolRepositorio.listar.mockResolvedValueOnce([{ id: '1' }] as any)
      const result = await service.listar('sup1')
      expect(result).toEqual([{ id: '1' }])
      expect(rolRepositorio.listar).toHaveBeenCalledWith('sup1')
    })
  })

  describe('listarTodos', () => {
    it('debe listar todos los roles con paginación', async () => {
      rolRepositorio.listarTodos.mockResolvedValueOnce(['r1'] as any)
      const result = await service.listarTodos({} as any)
      expect(result).toEqual(['r1'])
      expect(rolRepositorio.listarTodos).toHaveBeenCalledWith({})
    })
  })

  describe('crear', () => {
    it('debe crear un rol', async () => {
      rolRepositorio.crear.mockResolvedValueOnce({ id: '1' } as any)
      const result = await service.crear({ nombre: 'rol' } as any, 'user1')
      expect(result).toEqual({ id: '1' })
      expect(rolRepositorio.crear).toHaveBeenCalledWith(
        { nombre: 'rol' },
        'user1',
        undefined
      )
    })
  })

  describe('actualizar', () => {
    it('debe actualizar un rol si existe', async () => {
      rolRepositorio.buscarPorId.mockResolvedValueOnce({ id: '1' } as any)
      rolRepositorio.actualizar.mockResolvedValueOnce({} as any)

      const result = await service.actualizar(
        '1',
        { nombre: 'new' } as any,
        'user1'
      )

      expect(result).toEqual({ id: '1' })
      expect(rolRepositorio.actualizar).toHaveBeenCalledWith(
        '1',
        { nombre: 'new' },
        'user1',
        undefined
      )
    })

    it('debe lanzar NotFoundException si el rol no existe', async () => {
      rolRepositorio.buscarPorId.mockResolvedValueOnce(null)

      await expect(
        service.actualizar('1', { nombre: 'x' } as any, 'user1')
      ).rejects.toThrow(new NotFoundException(Messages.NO_PERMISSION_FOUND))
    })
  })

  describe('activar', () => {
    it('debe activar un rol si existe', async () => {
      rolRepositorio.buscarPorId.mockResolvedValueOnce({ id: '1' } as any)
      rolRepositorio.actualizar.mockResolvedValueOnce({} as any)

      const result = await service.activar('1', 'user1')

      expect(result).toEqual({ id: '1', estado: RolEstado.ACTIVE })
      expect(rolRepositorio.actualizar).toHaveBeenCalled()
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      rolRepositorio.buscarPorId.mockResolvedValueOnce(null)

      await expect(service.activar('1', 'user1')).rejects.toThrow(
        new NotFoundException(Messages.NO_PERMISSION_FOUND)
      )
    })
  })

  describe('inactivar', () => {
    it('debe inactivar un rol si existe', async () => {
      rolRepositorio.buscarPorId.mockResolvedValueOnce({ id: '1' } as any)
      rolRepositorio.actualizar.mockResolvedValueOnce({} as any)

      const result = await service.inactivar('1', 'user1')

      expect(result).toEqual({ id: '1', estado: RolEstado.INACTIVE })
      expect(rolRepositorio.actualizar).toHaveBeenCalled()
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      rolRepositorio.buscarPorId.mockResolvedValueOnce(null)

      await expect(service.inactivar('1', 'user1')).rejects.toThrow(
        new NotFoundException(Messages.NO_PERMISSION_FOUND)
      )
    })
  })

  describe('buscarPorNombreRol', () => {
    it('debe devolver un rol si existe', async () => {
      rolRepositorio.buscarPorNombreRol.mockResolvedValueOnce({
        id: '1',
      } as any)
      const result = await service.buscarPorNombreRol('ADMIN')
      expect(result).toEqual({ id: '1' })
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      rolRepositorio.buscarPorNombreRol.mockResolvedValueOnce(null)
      await expect(service.buscarPorNombreRol('ADMIN')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_ROLE)
      )
    })
  })

  describe('buscarPorId', () => {
    it('debe devolver un rol si existe', async () => {
      rolRepositorio.buscarPorId.mockResolvedValueOnce({ id: '1' } as any)
      const result = await service.buscarPorId('1')
      expect(result).toEqual({ id: '1' })
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      rolRepositorio.buscarPorId.mockResolvedValueOnce(null)
      await expect(service.buscarPorId('1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_ROLE)
      )
    })
  })

  describe('listarRolesPorIdEntidad', () => {
    it('debe listar roles por idEntidad y tipoRol', async () => {
      rolRepositorio.buscarPorIdEntidad.mockResolvedValueOnce(['r1'] as any)
      const result = await service.listarRolesPorIdEntidad('ent1', ['ROL1'])
      expect(result).toEqual(['r1'])
      expect(rolRepositorio.buscarPorIdEntidad).toHaveBeenCalledWith(
        'ent1',
        ['ROL1'],
        undefined
      )
    })
  })
})
