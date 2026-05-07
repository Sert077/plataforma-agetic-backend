import { Test, TestingModule } from '@nestjs/testing'
import { NodoFinStrategy } from './nodo-fin-strategy'
import { NodoRepository } from '../repository'
import { NotFoundException } from '@nestjs/common'
import { Messages } from '@/common/constants/response-messages'
import { NodoDto } from '../dto/nodo.dto'

describe('NodoFinStrategy', () => {
  let strategy: NodoFinStrategy
  let nodoRepository: any
  const fakeEntityManager = {} as any
  beforeEach(async () => {
    nodoRepository = {
      crear: jest.fn(),
      buscarPorId: jest.fn(),
      actualizar: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NodoFinStrategy,
        { provide: NodoRepository, useValue: nodoRepository },
      ],
    }).compile()

    strategy = module.get<NodoFinStrategy>(NodoFinStrategy)
  })

  describe('crear', () => {
    it('debe crear un nodo y devolver su id', async () => {
      nodoRepository.crear.mockResolvedValue({ id: 'n1' })

      const result = await strategy.crear(
        'f1',
        { nombre: 'Fin' } as any,
        'user',
        fakeEntityManager
      )
      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'Fin', idFlujo: 'f1' },
        'user',
        fakeEntityManager
      )
    })
  })

  describe('actualizar', () => {
    const sesion = { usuarioAuditoria: 'user' }

    it('debe lanzar NotFoundException si no existe el nodo', async () => {
      nodoRepository.buscarPorId.mockResolvedValue(null)

      await expect(
        strategy.actualizar('n1', { nombre: 'Fin' }, sesion as any)
      ).rejects.toThrow(new NotFoundException(Messages.NOT_FOUND_NODE))
    })

    it('debe actualizar el nodo si existe', async () => {
      nodoRepository.buscarPorId.mockResolvedValue({ id: 'n1' })
      nodoRepository.actualizar.mockResolvedValue({ id: 'n1', nombre: 'Fin' })

      const dto = {
        nombre: 'Fin',
        descripcion: 'desc',
        tipo: 'FIN',
        posicion: 1,
      }

      const result = await strategy.actualizar('n1', dto, sesion as any)

      expect(result).toEqual({ id: 'n1', nombre: 'Fin' })
      expect(nodoRepository.actualizar).toHaveBeenCalledWith(
        'n1',
        expect.any(NodoDto),
        'user',
        undefined
      )
    })
  })

  describe('obtenerNodo', () => {
    it('debe devolver undefined', async () => {
      const result = await strategy.obtenerNodo()
      expect(result).toBeUndefined()
    })
  })

  describe('obtenerNodoSinRecurso', () => {
    it('debe devolver undefined', async () => {
      const result = await strategy.obtenerNodoSinRecurso()
      expect(result).toBeUndefined()
    })
  })
})
