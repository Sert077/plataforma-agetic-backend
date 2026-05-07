import { Test, TestingModule } from '@nestjs/testing'
import { NodoDerivadorStrategy } from './nodo-derivador.strategy'
import { NodoRepository } from '../repository/nodo.repository'
import { PlantillaService } from '../service/plantilla.service'
import { ConflictException } from '@nestjs/common'
import { Messages } from '@/common/constants/response-messages'
import { PlantillaEstado } from '../constant'
import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'

jest.mock('@/common/lib/json-sanitizer.service', () => ({
  SanitizacionJsonService: {
    sanitizarJsonObject: jest.fn((json) => json),
  },
}))

describe('NodoDerivadorStrategy', () => {
  let strategy: NodoDerivadorStrategy
  let nodoRepository: any
  let plantillaService: any
  let evaluadorExpresionService: any

  beforeEach(async () => {
    nodoRepository = {
      existeNodoTipo: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
    }
    plantillaService = {
      buscarPorIdNodo: jest.fn(),
      actualizar: jest.fn(),
      crear: jest.fn(),
    }
    evaluadorExpresionService = {}

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NodoDerivadorStrategy,
        { provide: NodoRepository, useValue: nodoRepository },
        { provide: PlantillaService, useValue: plantillaService },
        {
          provide: EvaluadorExpresionService,
          useValue: evaluadorExpresionService,
        },
      ],
    }).compile()

    strategy = module.get<NodoDerivadorStrategy>(NodoDerivadorStrategy)
  })

  describe('crear', () => {
    it('debe lanzar ConflictException si ya existe nodo derivador', async () => {
      nodoRepository.existeNodoTipo.mockResolvedValue(true)

      await expect(
        strategy.crear('f1', { nombre: 'Derivador' } as any, 'user')
      ).rejects.toThrow(
        new ConflictException(Messages.EXCEPTION_NODO_DERIVADOR)
      )
    })

    it('debe crear nodo si no existe derivador', async () => {
      nodoRepository.existeNodoTipo.mockResolvedValue(false)
      nodoRepository.crear.mockResolvedValue({ id: 'n1' })

      const result = await strategy.crear(
        'f1',
        { nombre: 'Derivador' } as any,
        'user'
      )

      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'Derivador', idFlujo: 'f1' },
        'user',
        undefined
      )
    })
  })

  describe('actualizar', () => {
    const sesion = { usuarioAuditoria: 'user', idEntidad: 'e1' }

    it('debe actualizar plantilla existente si es frecuente', async () => {
      const dto = {
        nombre: 'Derivador',
        descripcion: 'desc',
        posicion: 1,
        configuracion: {
          frecuente: true,
          plantilla: { nombre: 'Plantilla X' },
        },
      }
      plantillaService.buscarPorIdNodo.mockResolvedValue({ id: 'p1' })
      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' })

      const result = await strategy.actualizar('n1', dto as any, sesion as any)

      expect(plantillaService.actualizar).toHaveBeenCalledWith(
        'p1',
        { nombre: 'Plantilla X', estado: PlantillaEstado.ACTIVE },
        sesion,
        undefined
      )
      expect(result).toEqual({ id: 'n1' })
    })

    it('debe crear plantilla si es frecuente y no existe', async () => {
      const dto = {
        nombre: 'Derivador',
        descripcion: 'desc',
        posicion: 1,
        configuracion: { frecuente: true, plantilla: { nombre: 'Nueva P' } },
      }
      plantillaService.buscarPorIdNodo.mockResolvedValue(null)
      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' })

      const result = await strategy.actualizar('n1', dto as any, sesion as any)

      expect(plantillaService.crear).toHaveBeenCalledWith(
        { idNodo: 'n1', idEntidad: 'e1', nombre: 'Nueva P' },
        'user',
        undefined
      )
      expect(result).toEqual({ id: 'n1' })
    })

    it('debe inactivar plantilla si no es frecuente y existe', async () => {
      const dto = {
        nombre: 'Derivador',
        descripcion: 'desc',
        posicion: 1,
        configuracion: { frecuente: false, plantilla: { nombre: 'P' } },
      }
      plantillaService.buscarPorIdNodo.mockResolvedValue({ id: 'p1' })
      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' })

      const result = await strategy.actualizar('n1', dto as any, sesion as any)

      expect(plantillaService.actualizar).toHaveBeenCalledWith(
        'p1',
        { estado: PlantillaEstado.INACTIVE },
        sesion,
        undefined
      )
      expect(result).toEqual({ id: 'n1' })
    })

    it('debe actualizar nodo sin tocar plantillas si no es frecuente y no existe', async () => {
      const dto = {
        nombre: 'Derivador',
        descripcion: 'desc',
        posicion: 1,
        configuracion: { frecuente: false },
      }
      plantillaService.buscarPorIdNodo.mockResolvedValue(null)
      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' })

      const result = await strategy.actualizar('n1', dto as any, sesion as any)

      expect(plantillaService.crear).not.toHaveBeenCalled()
      expect(plantillaService.actualizar).not.toHaveBeenCalled()
      expect(result).toEqual({ id: 'n1' })
    })
  })

  describe('obtenerNodo', () => {
    it('debe devolver datos del nodo', async () => {
      const nodo = {
        id: 'n1',
        nombre: 'Derivador',
        descripcion: 'desc',
        tipo: 'DERIVADOR',
        configuracion: { x: 'y' },
      } as any

      const result = await strategy.obtenerNodo(nodo)
      expect(result).toEqual({
        id: 'n1',
        nombre: 'Derivador',
        descripcion: 'desc',
        tipo: 'DERIVADOR',
        configuracion: { x: 'y' },
      })
    })
  })

  describe('obtenerNodoSinRecurso', () => {
    it('debe devolver datos del nodo sin cambios', async () => {
      const nodo = {
        id: 'n2',
        nombre: 'Derivador',
        descripcion: 'desc',
        tipo: 'DERIVADOR',
        configuracion: { a: 1 },
      } as any

      const result = await strategy.obtenerNodoSinRecurso(nodo)
      expect(result).toEqual({
        id: 'n2',
        nombre: 'Derivador',
        descripcion: 'desc',
        tipo: 'DERIVADOR',
        configuracion: { a: 1 },
      })
    })
  })
})
