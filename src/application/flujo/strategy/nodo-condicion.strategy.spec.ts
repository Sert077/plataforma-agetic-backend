import { Test, TestingModule } from '@nestjs/testing'
import { NodoCondicionStrategy } from './nodo-condicion.strategy'
import { NodoRepository } from '../repository'
import { NodoDto } from '../dto/nodo.dto'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'
import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'

jest.mock('@/common/lib/json-sanitizer.service', () => ({
  SanitizacionJsonService: {
    sanitizarJsonObject: jest.fn((json) => json),
  },
}))

describe('NodoCondicionStrategy', () => {
  let strategy: NodoCondicionStrategy
  let nodoRepository: any
  let evaluadorExpresionService: any

  beforeEach(async () => {
    nodoRepository = {
      crear: jest.fn(),
      actualizar: jest.fn(),
    }

    evaluadorExpresionService = {}

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NodoCondicionStrategy,
        { provide: NodoRepository, useValue: nodoRepository },
        {
          provide: EvaluadorExpresionService,
          useValue: evaluadorExpresionService,
        },
      ],
    }).compile()

    strategy = module.get<NodoCondicionStrategy>(NodoCondicionStrategy)
  })

  describe('crear', () => {
    it('debe crear nodo y devolver id', async () => {
      nodoRepository.crear.mockResolvedValue({ id: 'n1' })
      const result = await strategy.crear(
        'f1',
        { nombre: 'Nodo Cond' } as NodoDto,
        'user'
      )
      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'Nodo Cond', idFlujo: 'f1' },
        'user',
        undefined
      )
    })
  })

  describe('actualizar', () => {
    it('debe sanitizar configuracion y actualizar nodo', async () => {
      const actualizarDto = {
        nombre: 'Condición',
        descripcion: 'desc',
        posicion: 1,
        configuracion: { key: 'value' },
      }
      const sesion = { usuarioAuditoria: 'user' }

      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' })

      const result = await strategy.actualizar(
        'n1',
        actualizarDto as any,
        sesion as any
      )

      expect(SanitizacionJsonService.sanitizarJsonObject).toHaveBeenCalledWith({
        key: 'value',
      })
      expect(nodoRepository.actualizar).toHaveBeenCalled()
      expect(result).toEqual({ id: 'n1' })
    })
  })

  describe('obtenerNodo', () => {
    it('debe devolver nodo con sus datos', async () => {
      const nodo = {
        id: 'n1',
        nombre: 'Nodo Cond',
        descripcion: 'desc',
        tipo: 'CONDICION',
        configuracion: { k: 'v' },
      }

      const result = await strategy.obtenerNodo(nodo as any)
      expect(result).toEqual({
        id: 'n1',
        nombre: 'Nodo Cond',
        descripcion: 'desc',
        tipo: 'CONDICION',
        configuracion: { k: 'v' },
      })
    })
  })

  describe('obtenerNodoSinRecurso', () => {
    it('debe devolver nodo con sus datos (igual que obtenerNodo)', async () => {
      const nodo = {
        id: 'n2',
        nombre: 'Nodo Cond',
        descripcion: 'desc',
        tipo: 'CONDICION',
        configuracion: { k: 'v' },
      }

      const result = await strategy.obtenerNodoSinRecurso(nodo as any)
      expect(result).toEqual({
        id: 'n2',
        nombre: 'Nodo Cond',
        descripcion: 'desc',
        tipo: 'CONDICION',
        configuracion: { k: 'v' },
      })
    })
  })
})
