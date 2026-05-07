import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { TramiteCertificacionTipo } from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { Test, TestingModule } from '@nestjs/testing'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'
import { DecisionService } from '../../decision.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { DerivadorPasoStrategy } from './derivador-motor.strategy'
import { MapperService } from '../../mapper/mapper.service'

const nodoMock = new Nodo({
  nombre: 'Evaluar rutas',
  tipo: NodoTipo.DERIVADOR,
  configuracion: {
    mapeoConfig: [
      {
        origen: 'MNO.direccion.departamento',
        estatico: false,
        destino: 'departamento',
      },
    ],
    rutas: [
      { idAgencias: ['AG0001'], expresion: 'departamento = "LP"' },
      { idAgencias: ['AG0002'], expresion: 'departamento = "CBBA"' },
    ],
  },
})

describe('DerivadorPasoStrategy', () => {
  let service: DerivadorPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let evaluadorExpresionService: jest.Mocked<EvaluadorExpresionService>
  let decisionService: jest.Mocked<DecisionService>
  let asignacionAgenciaService: jest.Mocked<AsignacionAgenciaService>
  let mapperService: jest.Mocked<MapperService>

  const nodoDerivacion = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DerivadorPasoStrategy,
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: EvaluadorExpresionService,
          useValue: {
            evaluarRutas: jest.fn(),
          },
        },
        {
          provide: DecisionService,
          useValue: {
            crear: jest.fn(),
          },
        },
        {
          provide: MapperService,
          useValue: {
            obtenerDatosEntrada: jest.fn(),
          },
        },
        {
          provide: AsignacionAgenciaService,
          useValue: {
            asignar: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<DerivadorPasoStrategy>(DerivadorPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
    evaluadorExpresionService = module.get(EvaluadorExpresionService)
    decisionService = module.get(DecisionService)
    asignacionAgenciaService = module.get(AsignacionAgenciaService)
    mapperService = module.get(MapperService)
  })

  describe('crearTramitePaso', () => {
    it('debería retornar un paso de trámite', async () => {
      const idNodo = '0001'
      const idTramiteCertificacion = '0002'
      const tramitePaso = new TramitePaso({
        id: idNodo,
        idTramiteCertificacion,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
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
    it('debería retornar true si la derivación fue exitosa', async () => {
      const entradaDatos = {
        contextoDerivacion: {
          departamento: 'LP',
        },
      }
      const rutaSalida = {
        expresion: 'departamento = "LP"',
        idAgencias: ['AG0001'],
      }
      mapperService.obtenerDatosEntrada.mockResolvedValue(entradaDatos)
      evaluadorExpresionService.evaluarRutas.mockReturnValue(rutaSalida)
      asignacionAgenciaService.asignar.mockResolvedValue([])
      decisionService.crear.mockResolvedValue({ id: '0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: '0001' })

      const idTramitePaso = 'tp0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoDerivacion,
        tramiteCertificacion
      )

      expect(evaluadorExpresionService.evaluarRutas).toHaveBeenCalledWith(
        nodoDerivacion.configuracion.rutas,
        entradaDatos.contextoDerivacion
      )
      expect(asignacionAgenciaService.asignar).toHaveBeenCalledWith(
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idAgencias: rutaSalida.idAgencias,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })

    it('debería retornar false si ocurrio un error en la evaluación de derivación', async () => {
      const entradaDatos = {
        contextoDerivacion: {
          departamento: 'LP',
        },
      }
      mapperService.obtenerDatosEntrada.mockResolvedValue(entradaDatos)
      evaluadorExpresionService.evaluarRutas.mockImplementation(() => {
        throw new Error('Ocurrio un error en la derivación')
      })

      const idTramitePaso = 'tp0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
      })
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoDerivacion,
        tramiteCertificacion
      )

      expect(result).toBeFalsy()
    })
  })

  describe('obtenerIdNodoSiguiente', () => {
    it('debería retornar el id del nodo siguiente', async () => {
      const conexiones: Conexion[] = [
        new Conexion({
          id: '0005',
          destino: 'N005',
          tipo: 'NORMAL',
        }),
      ]
      const result = await service.obtenerIdNodoSiguiente(conexiones)

      expect(result).toEqual('N005')
    })
  })
})
