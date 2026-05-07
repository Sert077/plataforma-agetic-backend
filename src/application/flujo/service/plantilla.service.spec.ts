import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'

import { PlantillaService } from './plantilla.service'
import { PlantillaRepository } from '../repository/plantilla.repository'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { PlantillaDto, ActualizarPlantillaDto } from '../dto/plantilla.dto'

// 👇 mockeamos el decorador para evitar errores de inyección
jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {},
}))

describe('PlantillaService', () => {
  let service: PlantillaService
  let plantillaRepository: any

  beforeEach(async () => {
    plantillaRepository = {
      buscarPorId: jest.fn(),
      listarPorIdEntidad: jest.fn(),
      crear: jest.fn(),
      buscarPorIdNodo: jest.fn(),
      actualizar: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlantillaService,
        { provide: PlantillaRepository, useValue: plantillaRepository },
      ],
    }).compile()

    service = module.get<PlantillaService>(PlantillaService)
  })

  describe('buscarPorId', () => {
    it('debe devolver la plantilla si existe', async () => {
      plantillaRepository.buscarPorId.mockResolvedValue({ id: 'p1' })

      const result = await service.buscarPorId('p1')

      expect(result).toEqual({ id: 'p1' })
      expect(plantillaRepository.buscarPorId).toHaveBeenCalledWith(
        'p1',
        undefined
      )
    })

    it('debe lanzar NotFoundException si no existe la plantilla', async () => {
      plantillaRepository.buscarPorId.mockResolvedValue(null)

      await expect(service.buscarPorId('p1')).rejects.toThrow(NotFoundException)
    })
  })

  describe('listarPorIdEntidad', () => {
    it('debe listar las plantillas de la entidad', async () => {
      const filtro = { pagina: 1, limite: 10 } as any
      plantillaRepository.listarPorIdEntidad.mockResolvedValue([{ id: 'p1' }])

      const result = await service.listarPorIdEntidad('ent1', filtro)

      expect(result).toEqual([{ id: 'p1' }])
      expect(plantillaRepository.listarPorIdEntidad).toHaveBeenCalledWith(
        'ent1',
        filtro
      )
    })
  })

  describe('crear', () => {
    it('debe crear una nueva plantilla', async () => {
      const dto = { nombre: 'plantilla1' } as PlantillaDto
      plantillaRepository.crear.mockResolvedValue({ id: 'p1', ...dto })

      const result = await service.crear(dto, 'user1')

      expect(result).toEqual({ id: 'p1', ...dto })
      expect(plantillaRepository.crear).toHaveBeenCalledWith(
        dto,
        'user1',
        undefined
      )
    })
  })

  describe('buscarPorIdNodo', () => {
    it('debe devolver plantilla por idNodo', async () => {
      plantillaRepository.buscarPorIdNodo.mockResolvedValue({
        id: 'p1',
        idNodo: 'n1',
      })

      const result = await service.buscarPorIdNodo('n1')

      expect(result).toEqual({ id: 'p1', idNodo: 'n1' })
      expect(plantillaRepository.buscarPorIdNodo).toHaveBeenCalledWith(
        'n1',
        undefined
      )
    })
  })

  describe('actualizar', () => {
    it('debe actualizar plantilla si pertenece a la entidad del usuario', async () => {
      const dto = { nombre: 'updated' } as ActualizarPlantillaDto
      const sesion = {
        usuarioAuditoria: 'user1',
        idEntidad: 'ent1',
      } as SesionEntidadDto

      // Mock de buscarPorId
      service.buscarPorId = jest.fn().mockResolvedValue({
        id: 'p1',
        idEntidad: 'ent1',
      })

      plantillaRepository.actualizar.mockResolvedValue(true)

      const result = await service.actualizar('p1', dto, sesion)

      expect(result).toEqual({ id: 'p1' })
      expect(service.buscarPorId).toHaveBeenCalledWith('p1', undefined)
      expect(plantillaRepository.actualizar).toHaveBeenCalledWith(
        'p1',
        dto,
        'user1',
        undefined
      )
    })

    it('debe lanzar NotFoundException si la plantilla no pertenece a la entidad', async () => {
      const dto = { nombre: 'updated' } as ActualizarPlantillaDto
      const sesion = {
        usuarioAuditoria: 'user1',
        idEntidad: 'ent1',
      } as SesionEntidadDto

      service.buscarPorId = jest.fn().mockResolvedValue({
        id: 'p1',
        idEntidad: 'otraEntidad',
      })

      await expect(service.actualizar('p1', dto, sesion)).rejects.toThrow(
        NotFoundException
      )
    })
  })
})
