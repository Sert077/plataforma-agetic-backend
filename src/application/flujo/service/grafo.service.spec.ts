import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { GrafoService } from './grafo.service'
import { ConexionService } from './conexion.service'
import { NodoService } from './nodo.service'
import { GrafoFlujo } from '../util/flujo'
import { Nodo } from '../entity/nodo.entity'
import { AsignacionPermisoEstado } from '../constant'

// Mock de GrafoFlujo
jest.mock('../util/flujo')

describe('GrafoService', () => {
  let service: GrafoService
  let conexionService: any
  let nodoService: any

  beforeEach(async () => {
    conexionService = { obtenerConexionesPorIds: jest.fn() }
    nodoService = {
      buscarPorIdFlujo: jest.fn(),
      obtenerNodoValidadoEntidad: jest.fn(),
      buscarPorId: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GrafoService,
        { provide: ConexionService, useValue: conexionService },
        { provide: NodoService, useValue: nodoService },
      ],
    }).compile()

    service = module.get<GrafoService>(GrafoService)
  })

  describe('armarGrafoFlujo', () => {
    it('debe lanzar NotFoundException si no hay nodos', async () => {
      nodoService.buscarPorIdFlujo.mockResolvedValue([])
      await expect(service.armarGrafoFlujo('f1')).rejects.toThrow(
        NotFoundException
      )
    })

    it('debe retornar instancia de GrafoFlujo con nodos y conexiones', async () => {
      const nodos = [
        {
          id: 'n1',
          asignacionesPermisos: [{ estado: AsignacionPermisoEstado.ACTIV0 }],
        },
      ]
      nodoService.buscarPorIdFlujo.mockResolvedValue(nodos)
      conexionService.obtenerConexionesPorIds.mockResolvedValue([])

      const grafoMock = { mock: true }
      ;(GrafoFlujo as jest.Mock).mockImplementation(() => grafoMock)

      const result = await service.armarGrafoFlujo('f1')
      expect(result).toEqual(grafoMock)
      expect(GrafoFlujo).toHaveBeenCalled()
    })
  })

  describe('obtenerNodosAnteriores', () => {
    it('debe retornar nodos anteriores mapeados', async () => {
      nodoService.obtenerNodoValidadoEntidad.mockResolvedValue({
        idFlujo: 'f1',
      })
      const grafo = {
        obtenerNodosAnteriores: jest.fn().mockReturnValue({
          n1: new Nodo({ id: 'n1', tipo: 'FORM', codigo: 'c1' }),
        }),
      }
      jest.spyOn(service, 'armarGrafoFlujo').mockResolvedValue(grafo as any)

      const result = await service.obtenerNodosAnteriores('n1', 'ent1')
      expect(result[0]).toMatchObject({ id: 'n1', tipo: 'FORM', codigo: 'c1' })
    })
  })

  describe('obtenerSiguientesNodos', () => {
    it('debe retornar nodos siguientes mapeados', async () => {
      nodoService.buscarPorId.mockResolvedValue({ idFlujo: 'f1' })
      const nodoMock = { id: 'n2', tipo: 'FORM', codigo: 'c2' }
      const grafo = {
        obtenerConexionesDelNodo: jest
          .fn()
          .mockReturnValue([{ obtenerNodo: () => nodoMock }]),
      }
      jest.spyOn(service, 'armarGrafoFlujo').mockResolvedValue(grafo as any)

      const result = await service.obtenerSiguientesNodos('n1', 'ent1')
      expect(result[0]).toMatchObject({ id: 'n2', tipo: 'FORM', codigo: 'c2' })
    })
  })

  describe('existeNodoSiguiente', () => {
    it('debe retornar true si existe nodo siguiente', async () => {
      const grafo = { existeNodoSiguiente: jest.fn().mockReturnValue(true) }
      jest.spyOn(service, 'armarGrafoFlujo').mockResolvedValue(grafo as any)

      const result = await service.existeNodoSiguiente('f1', 'n1')
      expect(result).toBe(true)
    })
  })

  describe('obtenerPrimerNodoHabil', () => {
    it('debe retornar el primer nodo habilitado', () => {
      const nodoRaiz = { id: 'n1' }
      const nodoSiguiente = { id: 'n2' }
      const grafo = {
        obtenerNodoRaiz: jest.fn().mockReturnValue({
          obtenerNodo: () => nodoRaiz,
        }),
        obtenerConexionesDelNodo: jest
          .fn()
          .mockReturnValue([{ obtenerNodo: () => nodoSiguiente }]),
      }

      const result = service.obtenerPrimerNodoHabil(grafo as any)
      expect(result).toEqual(nodoSiguiente)
    })

    it('debe lanzar NotFoundException si no hay conexiones', () => {
      const nodoRaiz = { id: 'n1' }
      const grafo = {
        obtenerNodoRaiz: jest.fn().mockReturnValue({
          obtenerNodo: () => nodoRaiz,
        }),
        obtenerConexionesDelNodo: jest.fn().mockReturnValue([]),
      }

      expect(() => service.obtenerPrimerNodoHabil(grafo as any)).toThrow(
        NotFoundException
      )
    })
  })

  describe('obtenerNodoInicial', () => {
    it('debe retornar nodo inicial', () => {
      const nodoRaiz = { id: 'n1' }
      const grafo = {
        obtenerNodoRaiz: jest.fn().mockReturnValue({
          obtenerNodo: () => nodoRaiz,
        }),
      }
      const result = service.obtenerNodoInicial(grafo as any)
      expect(result).toEqual(nodoRaiz)
    })
  })

  describe('obtenerNodoActual', () => {
    it('debe retornar nodo actual', () => {
      const nodoActual = { obtenerNodo: () => ({ id: 'n1' }) }
      const grafo = { buscarNodo: jest.fn().mockReturnValue(nodoActual) }
      const result = service.obtenerNodoActual(grafo as any, 'n1')
      expect(result).toEqual({ id: 'n1' })
    })

    it('debe lanzar NotFoundException si nodo no existe', () => {
      const grafo = { buscarNodo: jest.fn().mockReturnValue(null) }
      expect(() => service.obtenerNodoActual(grafo as any, 'n1')).toThrow(
        NotFoundException
      )
    })
  })
})
