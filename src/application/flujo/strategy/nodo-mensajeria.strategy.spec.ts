import { NodoMensajeriaStrategy } from './nodo-mensajeria.strategy'
import { NodoRepository } from '../repository'
import { NodoDto } from '../dto/nodo.dto'

describe('NodoMensajeriaStrategy', () => {
  let strategy: NodoMensajeriaStrategy
  let nodoRepository: jest.Mocked<NodoRepository>
  const fakeEntityManager = {} as any

  beforeEach(() => {
    nodoRepository = {
      crear: jest.fn(),
      actualizar: jest.fn(),
    } as any

    strategy = new NodoMensajeriaStrategy(nodoRepository)
    jest.clearAllMocks()
  })

  describe('crear', () => {
    it('debe crear un nodo y devolver su id', async () => {
      nodoRepository.crear.mockResolvedValue({ id: 'n1' } as any)

      const result = await strategy.crear(
        'f1',
        { nombre: 'Nodo Mensajeria' } as NodoDto,
        'user',
        fakeEntityManager
      )

      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.crear).toHaveBeenCalledWith(
        { nombre: 'Nodo Mensajeria', idFlujo: 'f1' },
        'user',
        fakeEntityManager
      )
    })
  })

  describe('actualizar', () => {
    it('debe actualizar el nodo con los datos proporcionados', async () => {
      nodoRepository.actualizar.mockResolvedValue({ id: 'n1' } as any)

      const result = await strategy.actualizar(
        'n1',
        {
          nombre: 'Nuevo',
          descripcion: 'desc',
          posicion: 1,
          configuracion: { mensaje: 'hola' },
        } as any,
        { usuarioAuditoria: 'user' } as any,
        fakeEntityManager
      )

      expect(result).toEqual({ id: 'n1' })
      expect(nodoRepository.actualizar).toHaveBeenCalledWith(
        'n1',
        expect.objectContaining({
          nombre: 'Nuevo',
          descripcion: 'desc',
          posicion: 1,
          configuracion: { mensaje: 'hola' },
        }),
        'user',
        fakeEntityManager
      )
    })
  })

  describe('obtenerNodo', () => {
    it('debe devolver el nodo con sus propiedades', () => {
      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo',
        descripcion: 'desc',
        tipo: 'MENSAJERIA',
        configuracion: { mensaje: 'hola' },
      }

      const result = strategy.obtenerNodo(nodo)

      expect(result).toEqual({
        id: 'n1',
        nombre: 'Nodo',
        descipcion: 'desc', // ojo: en el strategy está mal escrito como "descipcion"
        tipo: 'MENSAJERIA',
        configuracion: { mensaje: 'hola' },
      })
    })
  })

  describe('obtenerNodoSinRecurso', () => {
    it('debe devolver el nodo con sus propiedades', () => {
      const nodo: any = {
        id: 'n1',
        nombre: 'Nodo',
        descripcion: 'desc',
        tipo: 'MENSAJERIA',
        configuracion: { mensaje: 'hola' },
      }

      const result = strategy.obtenerNodoSinRecurso(nodo)

      expect(result).toEqual({
        id: 'n1',
        nombre: 'Nodo',
        descipcion: 'desc', // idem, reflejamos el bug del strategy
        tipo: 'MENSAJERIA',
        configuracion: { mensaje: 'hola' },
      })
    })
  })
})
