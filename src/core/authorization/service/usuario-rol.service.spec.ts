import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { UsuarioRolService } from './usuario-rol.service'
import { UsuarioRolRepository } from '../repository/usuario-rol.repository'
import { Messages } from '@/common/constants/response-messages'
import { RolEnum } from '../rol.enum'

describe('UsuarioRolService', () => {
  let service: UsuarioRolService
  let usuarioRolRepositorio: jest.Mocked<UsuarioRolRepository>

  beforeEach(async () => {
    const mockUsuarioRolRepositorio = {
      obtenerPorIdUsuarioYrol: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioRolService,
        {
          provide: UsuarioRolRepository,
          useValue: mockUsuarioRolRepositorio,
        },
      ],
    }).compile()

    service = module.get<UsuarioRolService>(UsuarioRolService)
    usuarioRolRepositorio = module.get(
      UsuarioRolRepository
    ) as jest.Mocked<UsuarioRolRepository>
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('debe estar definido', () => {
    expect(service).toBeDefined()
  })

  describe('obtenerPorIdUsuarioYRol', () => {
    it('debe devolver el usuarioRol si existe', async () => {
      const mockUsuarioRol = {
        id: '1',
        idUsuario: 'u1',
        rol: RolEnum.ADMINISTRADOR,
      }
      usuarioRolRepositorio.obtenerPorIdUsuarioYrol.mockResolvedValueOnce(
        mockUsuarioRol as any
      )

      const result = await service.obtenerPorIdUsuarioYRol(
        'u1',
        RolEnum.ADMINISTRADOR
      )

      expect(result).toEqual(mockUsuarioRol)
      expect(
        usuarioRolRepositorio.obtenerPorIdUsuarioYrol
      ).toHaveBeenCalledWith('u1', RolEnum.ADMINISTRADOR, undefined)
    })

    it('debe lanzar NotFoundException si no existe el usuarioRol', async () => {
      usuarioRolRepositorio.obtenerPorIdUsuarioYrol.mockResolvedValueOnce(null)

      await expect(
        service.obtenerPorIdUsuarioYRol('u1', RolEnum.ADMINISTRADOR)
      ).rejects.toThrow(new NotFoundException(Messages.NOT_FOUND_USER_ROLE))
    })
  })
})
