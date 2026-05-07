import { Test, TestingModule } from '@nestjs/testing'
import { DashboardController } from './dashboard.controller'
import { TextService } from '@/common/lib/text.service'
import { Request } from 'express'
import { AuthZManagementService } from 'nest-authz'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { BadRequestException, CanActivate } from '@nestjs/common'
import { DashboardService } from '../service/dashboard.service'
import { DashboardDto } from '../dto'
import { PaginacionTramiteDto } from '@/application/tramite/dto/params-id.dto'

const mockRequest = {
  user: {
    id: TextService.generateUuid(),
    idRol: TextService.generateUuid(),
    rol: 'ADMINISTRADOR',
    idEntidad: TextService.generateUuid(),
  },
} as Request

const mockComponentes = [
  {
    id: '1',
    titulo: 'Perfil',
    tipo: 'PERFIL',
  },
  {
    id: '2',
    titulo: 'Solicitudes Pendientes sin ser atendidas',
    tipo: 'PERSONAL',
  },
  {
    id: '3',
    titulo: 'Solicitudes Concluidas',
    tipo: 'PERSONAL',
  },
  {
    id: '4',
    titulo: 'Solicitudes Rechazadas',
    tipo: 'PERSONAL',
  },
]

const mockEntidad = {
  widgets: [
    {
      nombre: 'Tramites en curso',
      cantidad: 0,
      icono: 'solar:clipboard-text-bold-duotone',
    },
  ],
}

describe('DashboardController', () => {
  let controller: DashboardController

  beforeAll(async () => {
    const mock_ForceFailGuard: CanActivate = {
      canActivate: jest.fn(() => true),
    }

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        {
          provide: DashboardService,
          useValue: {
            listar: jest.fn(() => mockComponentes),
            obtenerDatosEntidad: jest.fn().mockResolvedValueOnce(mockEntidad),
            obtenerDatosOperador: jest.fn().mockResolvedValueOnce(mockEntidad),
            obtenerDatosSupervisor: jest
              .fn()
              .mockResolvedValueOnce({ widgetsEntidad: mockEntidad.widgets }),
          },
        },
        {
          provide: AuthZManagementService,
          useValue: {},
        },
      ],
    })
      .overrideGuard(CasbinGuard)
      .useValue(mock_ForceFailGuard)
      .compile()

    controller = module.get<DashboardController>(DashboardController)
  })

  describe('listar', () => {
    it('Debería listar componentes de dashboard', async () => {
      const pagination = new PaginacionTramiteDto()
      const result = await controller.listar(pagination, mockRequest)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado')
      expect(result).toHaveProperty('mensaje')
      expect(result).toHaveProperty('datos')
      expect(result.datos).toBeInstanceOf(Array)
      expect(result.datos.length).toBe(4)
    })

    it('Debería lanzar error si no se encuentra rol en request', async () => {
      const pagination = new PaginacionTramiteDto()
      const mockReq = {
        user: { ...mockRequest.user, idRol: undefined },
      } as Request

      await expect(
        controller.listar(pagination, mockReq)
      ).rejects.toBeInstanceOf(BadRequestException)
    })
  })

  describe('listarParaAdminEntidad', () => {
    it('Debería listar información para el administrador de unidad y entidad', async () => {
      const queryDto = new DashboardDto()
      queryDto.fecha = new Date()

      const result = await controller.listarParaAdminEntidad(
        queryDto,
        mockRequest
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado')
      expect(result).toHaveProperty('mensaje')
      expect(result).toHaveProperty('datos')
      expect(result.datos).toHaveProperty('widgets')
      expect(result.datos).toEqual(mockEntidad)
      expect(result.datos.widgets).toBeInstanceOf(Array)
    })
  })

  describe('obtenerDatosOperador', () => {
    it('Debería listar información para el operador', async () => {
      const queryDto = new DashboardDto()
      queryDto.fecha = new Date()

      const result = await controller.obtenerDatosOperador(
        queryDto,
        mockRequest
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado')
      expect(result).toHaveProperty('mensaje')
      expect(result).toHaveProperty('datos')
      expect(result.datos).toHaveProperty('widgets')
      expect(result.datos).toEqual(mockEntidad)
      expect(result.datos.widgets).toBeInstanceOf(Array)
    })
  })

  describe('obtenerDatosSupervisor', () => {
    it('Debería listar información para el supervisor', async () => {
      const queryDto = new DashboardDto()
      queryDto.fecha = new Date()

      const result = await controller.obtenerDatosSupervisor(
        queryDto,
        mockRequest
      )

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado')
      expect(result).toHaveProperty('mensaje')
      expect(result).toHaveProperty('datos')
      expect(result.datos).toHaveProperty('widgetsEntidad')
      expect(result.datos.widgetsEntidad).toBeInstanceOf(Array)
    })
  })
})
