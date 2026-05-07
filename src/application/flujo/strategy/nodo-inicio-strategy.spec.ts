import { NotFoundException } from '@nestjs/common'
import { NodoRepository } from '../repository'
import { NodoDto } from '../dto/nodo.dto'
import { Messages } from '@/common/constants/response-messages'
import { NodoTipo } from '../constant'
import { NodoInicioStrategy } from './nodo-inicio-strategy'

describe('NodoInicioStrategy', () => {
  let strategy: NodoInicioStrategy
  let nodoRepository: jest.Mocked<NodoRepository>
  const fakeEntityManager = {} as any

  beforeEach(() => {
    nodoRepository = {
      existeNodoTipo: jest.fn(),
      crear: jest.fn(),
      buscarPorId: jest.fn(),
      actualizar: jest.fn(),
    } as any

    strategy = new NodoInicioStrategy(nodoRepository)
  })

  describe('crear', () => {
    it('debe lanzar NotFoundException si ya existe un nodo de tipo INICIO', async () => {
      nodoRepository.existeNodoTipo.mockResolvedValue(true)

      await expect(
        strategy.crear(
          'f1',
          { nombre: 'Inicio' } as NodoDto,
          'user',
          fakeEntityManager
        )
      ).rejects.toThrow(new NotFoundException(Messages.EXCEPTION_NODO_INICIO))

      expect(nodoRepository.existeNodoTipo).toHaveBeenCalledWith(
        'f1',
        NodoTipo.INICIO,
        fakeEntityManager
      )
      expect(nodoRepository.crear).not.toHaveBeenCalled()
    })

    it('debe crear un nodo de inicio y devolver su id', async () => {
      nodoRepository.existeNodoTipo.mockResolvedValue(false)
      nodoRepository.crear.mockResolvedValue({ id: 'n1' } as any)

      const result = await strategy.crear(
        'f1',
        { nombre: 'Inicio' } as NodoDto,
        'user',
        fakeEntityManager
      )

      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'Inicio', idFlujo: 'f1', camino: 'CONTINUAR' },
        'user',
        fakeEntityManager
      )
    })
  })

  describe('actualizar', () => {
    it('debe lanzar NotFoundException si nodo no existe', async () => {
      nodoRepository.buscarPorId.mockResolvedValue(null)

      await expect(
        strategy.actualizar(
          'n1',
          { nombre: 'Nuevo Inicio' },
          { usuarioAuditoria: 'user' } as any,
          fakeEntityManager
        )
      ).rejects.toThrow(new NotFoundException(Messages.NOT_FOUND_NODE))

      expect(nodoRepository.buscarPorId).toHaveBeenCalledWith(
        'n1',
        fakeEntityManager
      )
    })

    it('debe actualizar nodo existente y devolver el resultado', async () => {
      nodoRepository.buscarPorId.mockResolvedValue({ id: 'n1' } as any)
      nodoRepository.actualizar.mockResolvedValue({
        id: 'n1',
        nombre: 'Actualizado',
      } as any)

      const result = await strategy.actualizar(
        'n1',
        {
          nombre: 'Actualizado',
          descripcion: 'desc',
          tipo: NodoTipo.INICIO,
          posicion: 1,
        },
        { usuarioAuditoria: 'user' } as any,
        fakeEntityManager
      )

      expect(result).toEqual({ id: 'n1', nombre: 'Actualizado' })
      expect(nodoRepository.actualizar).toHaveBeenCalledWith(
        'n1',
        expect.any(NodoDto),
        'user',
        fakeEntityManager
      )
    })
  })
})
