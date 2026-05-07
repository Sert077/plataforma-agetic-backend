import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { Test, TestingModule } from '@nestjs/testing'
import { DecisionService } from '../../decision.service'
import { DerivadorMapper } from './derivador-mapper'

const nodoMock = new Nodo({
  nombre: 'Evaluar rutas',
  tipo: NodoTipo.DERIVADOR,
  configuracion: {
    mapeoConfig: [
      {
        origen: 'ABC.XYZ.genero',
        estatico: false,
        destino: 'genero',
      },
      {
        origen: 'MNO.persona.estadoCivil',
        estatico: false,
        destino: 'estadoCivil',
      },
    ],
  },
})

describe('DerivadorMapper', () => {
  let service: DerivadorMapper

  const nodoDerivacion = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DerivadorMapper,
        {
          provide: DecisionService,
          useValue: {},
        },
      ],
    }).compile()

    service = module.get<DerivadorMapper>(DerivadorMapper)
  })

  describe('obtenerCodigosOrigenes', () => {
    it('debería retornar una lista de códigos de nodos anteriores', () => {
      const result = service.obtenerCodigosOrigenes(nodoDerivacion)
      expect(result).toEqual(['ABC', 'MNO'])
    })
  })

  describe('obtenerDatosEntrada', () => {
    it('debería retornar un objeto con los datos de entrada para el nodo', async () => {
      const datosOrigen = {
        ABC: { XYZ: { genero: 'M' } },
        MNO: { persona: { estadoCivil: 'CASADO' } },
      }
      const result = await service.obtenerDatosEntrada(
        nodoDerivacion,
        datosOrigen
      )

      const resultadoEsperado = {
        contextoDerivacion: {
          genero: 'M',
          estadoCivil: 'CASADO',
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
