import { ConflictException, NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { ParametroService } from './parametro.service'
import { ParametroRepository } from '../repository'
import { Messages } from '@/common/constants/response-messages'
import { ParametroEstado } from '../constant'

describe('ParametroService', () => {
  let service: ParametroService
  let parametroRepositorio: jest.Mocked<ParametroRepository>

  beforeEach(async () => {
    const mockParametroRepositorio = {
      buscarPorCodigo: jest.fn(),
      buscarCodigo: jest.fn(),
      crear: jest.fn(),
      listar: jest.fn(),
      listarPorGrupo: jest.fn(),
      buscarPorId: jest.fn(),
      actualizar: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParametroService,
        {
          provide: ParametroRepository,
          useValue: mockParametroRepositorio,
        },
      ],
    }).compile()

    service = module.get<ParametroService>(ParametroService)
    parametroRepositorio = mockParametroRepositorio as any
  })

  describe('crear', () => {
    it('debe crear un parámetro si no existe duplicado', async () => {
      parametroRepositorio.buscarCodigo.mockResolvedValue(null)
      parametroRepositorio.crear.mockResolvedValue({
        id: '1',
        codigo: 'X',
      } as any)

      const result = await service.crear({ codigo: 'X' } as any, 'user')

      expect(result).toEqual({ id: '1', codigo: 'X' })
      expect(parametroRepositorio.crear).toHaveBeenCalledWith(
        { codigo: 'X' },
        'user'
      )
    })

    it('debe lanzar ConflictException si ya existe el parámetro', async () => {
      parametroRepositorio.buscarCodigo.mockResolvedValue({ id: '1' } as any)

      await expect(
        service.crear({ codigo: 'X' } as any, 'user')
      ).rejects.toThrow(new ConflictException(Messages.REPEATED_PARAMETER))
    })
  })

  describe('listar', () => {
    it('debe listar parámetros', async () => {
      parametroRepositorio.listar.mockResolvedValue([{ id: '1' }] as any)
      const result = await service.listar({} as any)
      expect(result).toEqual([{ id: '1' }])
    })
  })

  describe('listarPorGrupo', () => {
    it('debe listar parámetros por grupo', async () => {
      parametroRepositorio.listarPorGrupo.mockResolvedValue([
        { id: '1' },
      ] as any)
      const result = await service.listarPorGrupo('grupo1')
      expect(result).toEqual([{ id: '1' }])
    })
  })

  describe('actualizarDatos', () => {
    it('debe actualizar si el parámetro existe', async () => {
      parametroRepositorio.buscarPorId.mockResolvedValue({ id: '1' } as any)
      parametroRepositorio.actualizar.mockResolvedValue(undefined as any)

      const result = await service.actualizarDatos(
        '1',
        { nombre: 'nuevo' } as any,
        'user'
      )

      expect(result).toEqual({ id: '1' })
      expect(parametroRepositorio.actualizar).toHaveBeenCalled()
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      parametroRepositorio.buscarPorId.mockResolvedValue(null)

      await expect(
        service.actualizarDatos('1', {} as any, 'user')
      ).rejects.toThrow(new NotFoundException(Messages.EXCEPTION_DEFAULT))
    })
  })

  describe('activar', () => {
    it('debe activar un parámetro existente', async () => {
      parametroRepositorio.buscarPorId.mockResolvedValue({ id: '1' } as any)
      parametroRepositorio.actualizar.mockResolvedValue(undefined as any)

      const result = await service.activar('1', 'user')
      expect(result).toEqual({ id: '1', estado: ParametroEstado.ACTIVO })
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      parametroRepositorio.buscarPorId.mockResolvedValue(null)

      await expect(service.activar('1', 'user')).rejects.toThrow(
        new NotFoundException(Messages.EXCEPTION_DEFAULT)
      )
    })
  })

  describe('inactivar', () => {
    it('debe inactivar un parámetro existente', async () => {
      parametroRepositorio.buscarPorId.mockResolvedValue({ id: '1' } as any)
      parametroRepositorio.actualizar.mockResolvedValue(undefined as any)

      const result = await service.inactivar('1', 'user')
      expect(result).toEqual({ id: '1', estado: ParametroEstado.INACTIVO })
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      parametroRepositorio.buscarPorId.mockResolvedValue(null)

      await expect(service.inactivar('1', 'user')).rejects.toThrow(
        new NotFoundException(Messages.EXCEPTION_DEFAULT)
      )
    })
  })

  describe('obtenerPorCodigo', () => {
    it('debe devolver el parámetro si existe', async () => {
      parametroRepositorio.buscarPorCodigo.mockResolvedValue({ id: '1' } as any)
      const result = await service.obtenerPorCodigo('X')
      expect(result).toEqual({ id: '1' })
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      parametroRepositorio.buscarPorCodigo.mockResolvedValue(null)
      await expect(service.obtenerPorCodigo('X')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_PARAMETER)
      )
    })
  })

  describe('buscarPorId', () => {
    it('debe devolver el parámetro si existe', async () => {
      parametroRepositorio.buscarPorId.mockResolvedValue({ id: '1' } as any)
      const result = await service.buscarPorId('1')
      expect(result).toEqual({ id: '1' })
    })

    it('debe lanzar NotFoundException si no existe', async () => {
      parametroRepositorio.buscarPorId.mockResolvedValue(null)
      await expect(service.buscarPorId('1')).rejects.toThrow(
        new NotFoundException(Messages.NOT_FOUND_PARAMETER)
      )
    })
  })
})
