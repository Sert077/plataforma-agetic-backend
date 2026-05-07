import { NodoIopCifradoStrategy } from './nodo-iop-cifrado.strategy'
import { NodoRepository } from '../repository'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { NodoDto } from '../dto/nodo.dto'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'

jest.mock('@/common/lib/json-sanitizer.service', () => ({
  SanitizacionJsonService: {
    sanitizarJsonObject: jest.fn((obj) => obj),
  },
}))

describe('NodoIopCifradoStrategy', () => {
  let strategy: NodoIopCifradoStrategy
  let nodoRepository: jest.Mocked<NodoRepository>
  let peticionService: jest.Mocked<PeticionService>
  const fakeEntityManager = {} as any

  beforeEach(() => {
    nodoRepository = {
      crear: jest.fn(),
      actualizar: jest.fn(),
    } as any

    peticionService = {
      obtenerPorId: jest.fn(),
    } as any

    strategy = new NodoIopCifradoStrategy(nodoRepository, peticionService)
    jest.clearAllMocks()
  })

  describe('crear', () => {
    it('debe crear un nodo y devolver su id', async () => {
      nodoRepository.crear.mockResolvedValue({ id: 'n1' } as any)

      const result = await strategy.crear(
        'f1',
        { nombre: 'Nodo IOP Cifrado' } as NodoDto,
        'user',
        fakeEntityManager
      )

      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'Nodo IOP Cifrado', idFlujo: 'f1' },
        'user',
        fakeEntityManager
      )
    })
  })

  describe('actualizar', () => {
    it('debe sanitizar configuración y actualizar nodo', async () => {
      ;(
        SanitizacionJsonService.sanitizarJsonObject as jest.Mock
      ).mockReturnValue({
        key: 'value',
      })

      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' } as any)

      const result = await strategy.actualizar(
        'n1',
        {
          nombre: 'Nuevo',
          descripcion: 'desc',
          posicion: 1,
          configuracion: { key: 'value' },
          idRecurso: 'r1',
        } as any,
        { usuarioAuditoria: 'user' } as any,
        fakeEntityManager
      )

      expect(result).toEqual({ id: 'n1' })
      expect(SanitizacionJsonService.sanitizarJsonObject).toHaveBeenCalledWith({
        key: 'value',
      })
      expect(nodoRepository.actualizar).toHaveBeenCalledWith(
        'n1',
        expect.objectContaining({
          nombre: 'Nuevo',
          descripcion: 'desc',
          posicion: 1,
          configuracion: { key: 'value' },
          idRecurso: 'r1',
        }),
        'user',
        fakeEntityManager
      )
    })
  })

  describe('obtenerNodo', () => {
    it('debe devolver nodo con recurso cuando idRecurso existe', async () => {
      peticionService.obtenerPorId.mockResolvedValue({
        id: 'p1',
        titulo: 'Petición',
        categoria: 'Categoria',
        configuracion: { a: 1 },
      } as any)

      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo',
        descripcion: 'desc',
        tipo: 'IOP_CIFRADO',
        configuracion: { a: 1 },
        idRecurso: 'p1',
      }

      const result = await strategy.obtenerNodo(nodo, 'e1', fakeEntityManager)

      expect(result).toEqual({
        id: 'n1',
        nombre: 'Nodo',
        descripcion: 'desc',
        tipo: 'IOP_CIFRADO',
        configuracion: { a: 1 },
        recurso: {
          id: 'p1',
          titulo: 'Petición',
          categoria: 'Categoria',
          configuracion: { a: 1 },
        },
      })
      expect(peticionService.obtenerPorId).toHaveBeenCalledWith(
        'p1',
        fakeEntityManager
      )
    })

    it('debe devolver nodo con recurso null cuando idRecurso no existe', async () => {
      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo',
        descripcion: 'desc',
        tipo: 'IOP_CIFRADO',
        configuracion: { a: 1 },
        idRecurso: null,
      }

      const result = await strategy.obtenerNodo(nodo, 'e1', fakeEntityManager)

      expect(result.recurso).toBeNull()
      expect(peticionService.obtenerPorId).not.toHaveBeenCalled()
    })
  })

  describe('obtenerNodoSinRecurso', () => {
    it('debe devolver nodo con recurso reducido cuando idRecurso existe', async () => {
      peticionService.obtenerPorId.mockResolvedValue({
        id: 'p1',
        titulo: 'Petición',
        categoria: 'Categoria',
      } as any)

      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo',
        descripcion: 'desc',
        tipo: 'IOP_CIFRADO',
        configuracion: { a: 1 },
        idRecurso: 'p1',
      }

      const result = await strategy.obtenerNodoSinRecurso(
        nodo,
        'e1',
        fakeEntityManager
      )

      expect(result.recurso).toEqual({
        id: 'p1',
        titulo: 'Petición',
        categoria: 'Categoria',
      })
      expect(peticionService.obtenerPorId).toHaveBeenCalledWith(
        'p1',
        fakeEntityManager
      )
    })

    it('debe devolver recurso null cuando idRecurso no existe', async () => {
      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo',
        descripcion: 'desc',
        tipo: 'IOP_CIFRADO',
        configuracion: { a: 1 },
        idRecurso: null,
      }

      const result = await strategy.obtenerNodoSinRecurso(
        nodo,
        'e1',
        fakeEntityManager
      )

      expect(result.recurso).toBeNull()
      expect(peticionService.obtenerPorId).not.toHaveBeenCalled()
    })
  })
})
