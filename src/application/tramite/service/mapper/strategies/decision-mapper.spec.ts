import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { Decision } from '@/application/tramite/entity/decision.entity'
import { Test, TestingModule } from '@nestjs/testing'
import { DecisionService } from '../../decision.service'
import { DecisionMapper } from './decision-mapper'

const nodoMock = new Nodo({
  nombre: 'Evaluar condición',
  tipo: NodoTipo.DECISION,
  configuracion: {
    mapeoConfig: [
      {
        origen: 'ABC.MNO.tipoPersona',
        estatico: false,
        destino: 'tipoPersona',
      },
      {
        origen: 'ABC.FGH.genero',
        estatico: false,
        destino: 'genero',
      },
    ],
  },
})

describe('DecisionMapper', () => {
  let service: DecisionMapper
  let decisionService: jest.Mocked<DecisionService>

  const nodoDecision = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DecisionMapper,
        {
          provide: DecisionService,
          useValue: {
            obtenerPorIdTramitePaso: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<DecisionMapper>(DecisionMapper)
    decisionService = module.get(DecisionService)
  })

  describe('obtenerCodigosOrigenes', () => {
    it('debería retornar una lista de códigos de nodos anteriores', () => {
      const result = service.obtenerCodigosOrigenes(nodoDecision)
      expect(result).toEqual(['ABC'])
    })
  })

  describe('obtenerDatosEntrada', () => {
    it('debería retornar un objeto con los datos de entrada para el nodo', async () => {
      const datosOrigen = {
        ABC: { MNO: { tipoPersona: 'NATURAL' }, FGH: { genero: 'F' } },
      }
      const result = await service.obtenerDatosEntrada(
        nodoDecision,
        datosOrigen
      )

      const resultadoEsperado = {
        contextoDecision: {
          tipoPersona: 'NATURAL',
          genero: 'F',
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
            mensaje: 'Evaluación exitosa',
          },
        },
      })
      decisionService.obtenerPorIdTramitePaso.mockResolvedValue(decision)

      const result = await service.obtenerDatosSalida('0001')

      expect(result).toEqual(decision.respuesta.datos)
    })
  })
})
