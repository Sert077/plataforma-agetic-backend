import { Test, TestingModule } from '@nestjs/testing'
import { AuthorizationService } from './authorization.service'
import { AuthZManagementService } from 'nest-authz'
import { ModuloService } from '../service/modulo.service'

describe('AuthorizationService', () => {
  let service: AuthorizationService
  let authZManagerService: jest.Mocked<AuthZManagementService>
  let moduloService: jest.Mocked<ModuloService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthorizationService,
        {
          provide: AuthZManagementService,
          useValue: {
            getFilteredPolicy: jest.fn(),
          },
        },
        {
          provide: ModuloService,
          useValue: {
            listarTodo: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<AuthorizationService>(AuthorizationService)
    authZManagerService = module.get(
      AuthZManagementService
    ) as jest.Mocked<AuthZManagementService>
    moduloService = module.get(ModuloService) as jest.Mocked<ModuloService>
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('obtenerRoles', () => {
    it('debe retornar los roles desde AuthZManagementService', async () => {
      const mockPolicies = [['admin', '/home', 'GET']]
      authZManagerService.getFilteredPolicy.mockResolvedValue(
        mockPolicies as any
      )

      const result = await service.obtenerRoles()

      expect(authZManagerService.getFilteredPolicy).toHaveBeenCalledWith(
        3,
        'frontend'
      )
      expect(result).toEqual(mockPolicies)
    })
  })

  describe('obtenerPermisosPorRol', () => {
    it('debe retornar módulos filtrados por rol y submódulos permitidos', async () => {
      const mockPolicies = [
        ['admin', '/sub1', 'GET'],
        ['user', '/sub2', 'GET'],
      ]
      const mockModules = [
        {
          id: '1',
          nombre: 'Módulo 1',
          subModulo: [
            { url: '/sub1', nombre: 'Submódulo 1' },
            { url: '/subX', nombre: 'Submódulo X' },
          ],
        },
        {
          id: '2',
          nombre: 'Módulo 2',
          subModulo: [{ url: '/sub2', nombre: 'Submódulo 2' }],
        },
      ]

      authZManagerService.getFilteredPolicy.mockResolvedValue(
        mockPolicies as any
      )
      moduloService.listarTodo.mockResolvedValue(mockModules as any)

      const result = await service.obtenerPermisosPorRol('admin')

      expect(authZManagerService.getFilteredPolicy).toHaveBeenCalledWith(
        3,
        'frontend'
      )
      expect(moduloService.listarTodo).toHaveBeenCalled()
      expect(result).toEqual([
        {
          id: '1',
          nombre: 'Módulo 1',
          subModulo: [{ url: '/sub1', nombre: 'Submódulo 1' }],
        },
      ])
    })

    it('debe retornar arreglo vacío si no hay submódulos permitidos', async () => {
      const mockPolicies = [['otroRol', '/sub1', 'GET']]
      const mockModules = [
        {
          id: '1',
          nombre: 'Módulo 1',
          subModulo: [{ url: '/sub1', nombre: 'Submódulo 1' }],
        },
      ]

      authZManagerService.getFilteredPolicy.mockResolvedValue(
        mockPolicies as any
      )
      moduloService.listarTodo.mockResolvedValue(mockModules as any)

      const result = await service.obtenerPermisosPorRol('admin')

      expect(result).toEqual([])
    })
  })
})
