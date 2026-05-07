import { NodoPpeStrategy } from './nodo-ppe.strategy'
import { NodoRepository } from '../repository'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { NodoDto } from '../dto/nodo.dto'

describe('NodoPpeStrategy', () => {
  let strategy: NodoPpeStrategy
  let nodoRepository: jest.Mocked<NodoRepository>
  let credencialService: jest.Mocked<CredencialService>
  const fakeEntityManager = {} as any

  beforeEach(() => {
    nodoRepository = {
      crear: jest.fn(),
      actualizar: jest.fn(),
    } as any

    credencialService = {
      obtenerPorId: jest.fn(),
      obtenerCredencialPorIdYEntidad: jest.fn(),
    } as any

    strategy = new NodoPpeStrategy(nodoRepository, credencialService)
    jest.clearAllMocks()
  })

  describe('crear', () => {
    it('debe crear un nodo y devolver su id', async () => {
      nodoRepository.crear.mockResolvedValue({ id: 'n1' } as any)

      const result = await strategy.crear(
        'f1',
        { nombre: 'Nodo PPE' } as NodoDto,
        'user',
        fakeEntityManager
      )

      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'Nodo PPE', idFlujo: 'f1' },
        'user',
        fakeEntityManager
      )
    })
  })

  describe('actualizar', () => {
    it('debe actualizar el nodo correctamente', async () => {
      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' } as any)

      const result = await strategy.actualizar(
        'n1',
        {
          nombre: 'Nuevo PPE',
          descripcion: 'desc',
          posicion: 1,
          configuracion: { key: 'value' },
        } as any,
        { usuarioAuditoria: 'user' } as any,
        fakeEntityManager
      )

      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.actualizar).toHaveBeenCalledWith(
        'n1',
        expect.objectContaining({
          nombre: 'Nuevo PPE',
          descripcion: 'desc',
          posicion: 1,
          configuracion: { key: 'value' },
        }),
        'user',
        fakeEntityManager
      )
    })
  })

  describe('obtenerNodo', () => {
    it('debe devolver el nodo con credenciales si existen', async () => {
      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo PPE',
        descripcion: 'desc',
        tipo: 'PPE',
        configuracion: {
          credencialPpe: 'c1',
          credencialPpte: 'c2',
        },
      }

      credencialService.obtenerPorId
        .mockResolvedValueOnce({ id: 'c1', nombre: 'Cred PPE' } as any)
        .mockResolvedValueOnce({ id: 'c2', nombre: 'Cred PPTE' } as any)

      const result = await strategy.obtenerNodo(nodo, 'e1', fakeEntityManager)

      expect(result.configuracion.credencialPpe).toEqual({
        id: 'c1',
        nombre: 'Cred PPE',
      })
      expect(result.configuracion.credencialPpte).toEqual({
        id: 'c2',
        nombre: 'Cred PPTE',
      })
    })

    it('debe devolver null en credenciales si no existen', async () => {
      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo PPE',
        descripcion: 'desc',
        tipo: 'PPE',
        configuracion: {},
      }

      const result = await strategy.obtenerNodo(nodo, 'e1', fakeEntityManager)

      expect(result.configuracion.credencialPpe).toBeNull()
      expect(result.configuracion.credencialPpte).toBeNull()
    })
  })

  describe('obtenerNodoSinRecurso', () => {
    it('debe devolver el nodo con credenciales usando obtenerCredencialPorIdYEntidad', async () => {
      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo PPE',
        descripcion: 'desc',
        tipo: 'PPE',
        configuracion: {
          credencialPpe: 'c1',
          credencialPpte: 'c2',
        },
      }

      credencialService.obtenerCredencialPorIdYEntidad
        .mockResolvedValueOnce({ id: 'c1', nombre: 'Cred PPE' } as any)
        .mockResolvedValueOnce({ id: 'c2', nombre: 'Cred PPTE' } as any)

      const result = await strategy.obtenerNodoSinRecurso(
        nodo,
        'e1',
        fakeEntityManager
      )

      expect(result.configuracion.credencialPpe).toEqual({
        id: 'c1',
        nombre: 'Cred PPE',
      })
      expect(result.configuracion.credencialPpte).toEqual({
        id: 'c2',
        nombre: 'Cred PPTE',
      })
    })

    it('debe devolver null si no hay credenciales', async () => {
      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo PPE',
        descripcion: 'desc',
        tipo: 'PPE',
        configuracion: {},
      }

      const result = await strategy.obtenerNodoSinRecurso(
        nodo,
        'e1',
        fakeEntityManager
      )

      expect(result.configuracion.credencialPpe).toBeNull()
      expect(result.configuracion.credencialPpte).toBeNull()
    })
  })
})
