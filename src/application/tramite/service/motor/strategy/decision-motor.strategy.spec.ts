import { NodoTipo } from '@/application/flujo/constant'
import { CompuertaDto } from '@/application/flujo/dto'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import {
  EMPTY_STRING,
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
} from '@/common/constants'
import { Test, TestingModule } from '@nestjs/testing'
import { DecisionService } from '../../decision.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { MetadataDto } from '../interface/motor.interface'
import { DecisionPasoStrategy } from './decision-motor.strategy'
import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'
import { MapperService } from '../../mapper/mapper.service'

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
    compuertas: [
      {
        expresion: 'genero == "F"',
        idNodo: 'N002',
      },
      {
        expresion: 'genero == "M"',
        idNodo: 'N001',
      },
    ],
  },
})

describe('DecisionPasoStrategy', () => {
  let service: DecisionPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let mapperService: jest.Mocked<MapperService>
  let evaluadorExpresionService: jest.Mocked<EvaluadorExpresionService>
  let decisionService: jest.Mocked<DecisionService>

  const nodoDecision = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DecisionPasoStrategy,
        {
          provide: MapperService,
          useValue: {
            obtenerDatosEntrada: jest.fn(),
          },
        },
        {
          provide: EvaluadorExpresionService,
          useValue: {
            evaluarCompuertas: jest.fn(),
          },
        },
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: DecisionService,
          useValue: {
            crear: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<DecisionPasoStrategy>(DecisionPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
    mapperService = module.get(MapperService)
    evaluadorExpresionService = module.get(EvaluadorExpresionService)
    decisionService = module.get(DecisionService)
  })

  describe('crearTramitePaso', () => {
    it('debería retornar un paso de trámite', async () => {
      const idNodo = '0003'
      const idTramiteCertificacion = '0002'
      const tramitePaso = new TramitePaso({
        id: idNodo,
        idTramiteCertificacion,
        estadoBandeja: StatusBandejaTramitePaso.PARA,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
      })
      tramitePasoService.crear.mockResolvedValue(tramitePaso)

      const result = await service.crearTramitePaso(
        idNodo,
        idTramiteCertificacion
      )

      expect(result).toEqual(tramitePaso)
    })
  })

  describe('ejecutarNodo', () => {
    it('debería retornar true', async () => {
      const result = await service.ejecutarNodo(
        '0001',
        {} as Nodo,
        {} as TramiteCertificacion
      )

      expect(result).toBeTruthy()
    })
  })

  describe('obtenerIdNodoSiguiente', () => {
    it('debería retornar el id del nodo siguiente de acuerdo a la evaluación de compuertas', async () => {
      mapperService.obtenerDatosEntrada.mockResolvedValue({
        contextoDecision: {
          genero: 'M',
        },
      })
      const compuertaSalida = nodoDecision.configuracion
        .compuertas[1] as CompuertaDto
      evaluadorExpresionService.evaluarCompuertas.mockReturnValue(
        compuertaSalida
      )
      decisionService.crear.mockResolvedValue({ id: '0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: '0001' })

      const conexiones: Conexion[] = [
        new Conexion({
          id: '0001',
          destino: 'N001',
          tipo: 'NORMAL',
        }),
        new Conexion({
          id: '0002',
          destino: 'N002',
          tipo: 'NORMAL',
        }),
      ]
      const result = await service.obtenerIdNodoSiguiente(conexiones, {
        nodo: nodoDecision,
      } as MetadataDto)

      expect(result).toEqual(compuertaSalida.idNodo)
    })

    it('debería retornar un string vacio si ocurre un error', async () => {
      mapperService.obtenerDatosEntrada.mockResolvedValue({
        contextoDecision: {
          genero: 'M',
        },
      })
      const compuertaSalida = nodoDecision.configuracion
        .compuertas[1] as CompuertaDto
      evaluadorExpresionService.evaluarCompuertas.mockReturnValue(
        compuertaSalida
      )
      decisionService.crear.mockResolvedValue({ id: '0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: '0001' })

      const conexiones: Conexion[] = [
        new Conexion({
          id: '0005',
          destino: 'N005',
          tipo: 'NORMAL',
        }),
      ]
      const result = await service.obtenerIdNodoSiguiente(conexiones, {
        nodo: nodoDecision,
      } as MetadataDto)

      expect(result).toEqual(EMPTY_STRING)
    })
  })
})
