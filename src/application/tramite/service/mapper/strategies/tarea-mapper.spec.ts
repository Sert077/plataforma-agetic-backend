import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { Decision } from '@/application/tramite/entity/decision.entity'
import { Test, TestingModule } from '@nestjs/testing'
import { DecisionService } from '../../decision.service'
import { TareaMapper } from './tarea-mapper'

const nodoMock = new Nodo({
  nombre: 'Ejecutar tareas',
  tipo: NodoTipo.TAREA,
  configuracion: {
    mapeoConfig: [
      {
        origen: 'ABC.MNO.genero',
        estatico: false,
        destino: 'genero',
      },
    ],
    lista: [
      {
        rutaListaOrigen: 'PET.products',
        rutaListaDestino: 'productos',
      },
    ],
  },
})

describe('TareaMapper', () => {
  let service: TareaMapper
  let decisionService: jest.Mocked<DecisionService>

  const nodoTarea = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TareaMapper,
        {
          provide: DecisionService,
          useValue: {
            obtenerPorIdTramitePaso: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<TareaMapper>(TareaMapper)
    decisionService = module.get(DecisionService)
  })

  describe('obtenerCodigosOrigenes', () => {
    it('debería retornar una lista de códigos de nodos anteriores', () => {
      const result = service.obtenerCodigosOrigenes(nodoTarea)
      expect(result).toEqual(['ABC', 'PET'])
    })
  })

  describe('obtenerDatosEntrada', () => {
    it('debería retornar un objeto con los datos de entrada para el nodo', async () => {
      const datosOrigen = {
        ABC: { MNO: { genero: 'F' } },
        PET: {
          products: [{ code: 'P1', detail: 'Producto 1', price: 50 }],
        },
      }
      const result = await service.obtenerDatosEntrada(nodoTarea, datosOrigen)

      const resultadoEsperado = {
        contextoExterno: {
          genero: 'F',
        },
        listasOrigen: {
          productos: [{ code: 'P1', detail: 'Producto 1', price: 50 }],
        },
      }
      expect(result).toEqual(resultadoEsperado)
    })
  })

  describe('obtenerDatosSalida', () => {
    it('debería retornar un objeto con datos de salida', async () => {
      const decision = new Decision({
        respuesta: {
          datos: {
            precio: '100$',
          },
        },
      })
      decisionService.obtenerPorIdTramitePaso.mockResolvedValue(decision)

      const result = await service.obtenerDatosSalida('0001')

      expect(result).toEqual(decision.respuesta.datos)
    })
  })
})
