import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { Test, TestingModule } from '@nestjs/testing'
import { PPEMapper } from './ppe-mapper'

const nodoMock = new Nodo({
  nombre: 'Pagar trámite',
  tipo: NodoTipo.PPE,
  configuracion: {
    productos: [
      {
        codigo: 'P1',
        precio: 'XYZ.MNO.precio',
        dinamico: true,
      },
      {
        codigo: 'P2',
        precio: 100,
        dinamico: false,
      },
    ],
  },
})

describe('PPEMapper', () => {
  let service: PPEMapper

  const nodoPpe = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PPEMapper],
    }).compile()

    service = module.get<PPEMapper>(PPEMapper)
  })

  describe('obtenerCodigosOrigenes', () => {
    it('debería retornar una lista de códigos de nodos anteriores', () => {
      const result = service.obtenerCodigosOrigenes(nodoPpe)
      expect(result).toEqual(['XYZ'])
    })
  })

  describe('obtenerDatosEntrada', () => {
    it('debería retornar un objeto con los precios de productos', async () => {
      const datosOrigen = {
        XYZ: { MNO: { precio: '50' } },
      }
      const result = await service.obtenerDatosEntrada(nodoPpe, datosOrigen)

      const resultadoEsperado = {
        precios: {
          P1: '50',
          P2: 100,
        },
      }
      expect(result).toEqual(resultadoEsperado)
    })
  })

  describe('obtenerDatosSalida', () => {
    it('debería retornar un objeto vacio', async () => {
      const result = await service.obtenerDatosSalida()
      expect(result).toEqual({})
    })
  })
})
