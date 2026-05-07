import { EvaluadorExpresionService } from '@/application/entidad/service/evaluador-expresion.service'
import { NodoTipo } from '@/application/flujo/constant'
import { ConfiguracionTareaDto } from '@/application/flujo/dto'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { EstadoTarea } from '@/application/tramite/constants'
import { TipoEvaluacion } from '@/application/tramite/entity/decision.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { Test, TestingModule } from '@nestjs/testing'
import { DecisionService } from '../../decision.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { TareaPasoStrategy } from './tarea-motor.strategy'
import { MapperService } from '../../mapper/mapper.service'
import { SesionDto } from '@/common/dto/sesion.dto'

const nodoMock = new Nodo({
  nombre: 'Ejecutar tareas',
  tipo: NodoTipo.TAREA,
  configuracion: {
    mapeoConfig: [
      {
        destino: 'genero',
        origen: 'SSNDTSOLICITANTE.ssndtGenero',
        estatico: false,
        tipoDestino: 'string',
      },
      {
        destino: 'monto',
        origen: 'NW8W3IL8.49CP9SGGC7.precio',
        estatico: false,
        tipoDestino: 'number',
      },
    ],
    tratamiento: [
      {
        funcion: 'MONEDA',
        campo: 'monto',
      },
    ],
    salidasDatos: [
      {
        variable: 'precio',
        expresiones: [
          {
            expresion: "genero == 'F'",
            valor: '10',
          },
          {
            expresion: "genero == 'M'",
            valor: '20',
          },
        ],
        tipo: 'number',
      },
    ],
  },
})

describe('TareaPasoStrategy', () => {
  let service: TareaPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let mapperService: jest.Mocked<MapperService>
  let evaluadorExpresionService: jest.Mocked<EvaluadorExpresionService>
  let decisionService: jest.Mocked<DecisionService>

  const nodoTarea = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TareaPasoStrategy,
        {
          provide: MapperService,
          useValue: {
            obtenerDatosEntrada: jest.fn(),
          },
        },
        {
          provide: EvaluadorExpresionService,
          useValue: {
            tratarDatos: jest.fn(),
            evaluarSalidaDatos: jest.fn(),
            evaluarLista: jest.fn(),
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

    service = module.get<TareaPasoStrategy>(TareaPasoStrategy)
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
    it('debería retornar true si ejecuto las tareas con exito', async () => {
      const entradaDatos = {
        contextoExterno: {
          genero: 'F',
          precio: 10000,
        },
        listasOrigen: {},
      }
      mapperService.obtenerDatosEntrada.mockResolvedValue(entradaDatos)
      evaluadorExpresionService.tratarDatos.mockReturnValue({
        monto: 'Bs. 10.000',
      })
      evaluadorExpresionService.evaluarSalidaDatos.mockReturnValue({
        precio: '10',
      })
      evaluadorExpresionService.evaluarLista.mockResolvedValue({})
      decisionService.crear.mockResolvedValue({ id: '0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: '0001' })

      const idTramitePaso = 'tp0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idUsuarioSolicitante: 'us0001',
      })
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoTarea,
        tramiteCertificacion
      )

      const { tratamiento, salidasDatos } =
        nodoTarea.configuracion as ConfiguracionTareaDto
      const entradaEsperada = {
        entrada: {
          contexto: entradaDatos.contextoExterno,
          configuracion: nodoTarea.configuracion,
          listas: {},
        },
        respuesta: {
          finalizado: true,
          estado: EstadoTarea.TAREA_EXITOSA,
          mensaje: 'Tareas procesadas con éxito',
          datos: {
            monto: 'Bs. 10.000',
            precio: '10',
          },
        },
        tipo: TipoEvaluacion.DATOS_SALIDA,
        idTramitePaso,
      }
      expect(evaluadorExpresionService.tratarDatos).toHaveBeenCalledWith(
        tratamiento,
        entradaDatos.contextoExterno
      )
      expect(evaluadorExpresionService.evaluarSalidaDatos).toHaveBeenCalledWith(
        salidasDatos,
        entradaDatos.contextoExterno
      )
      expect(decisionService.crear).toHaveBeenCalledWith(
        entradaEsperada,
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })

    it('debería retornar false si ocurrio un error en la evaluación de alguna tarea', async () => {
      const entradaDatos = {
        contextoExterno: {
          genero: 'F',
          precio: 10000,
        },
        listasOrigen: {},
      }
      mapperService.obtenerDatosEntrada.mockResolvedValue(entradaDatos)
      evaluadorExpresionService.tratarDatos.mockImplementation(() => {
        throw new Error('Ocurrió un error en la evaluación')
      })

      const idTramitePaso = 'tp0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idUsuarioSolicitante: 'us0001',
      })
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoTarea,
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

  describe('forzarEjecucion', () => {
    it('debería retornar true si ejecuto las tareas con exito, forzando la salida de datos', async () => {
      const entradaDatos = {
        contextoExterno: {
          genero: 'F',
          precio: 10000,
        },
        listasOrigen: {},
      }
      mapperService.obtenerDatosEntrada.mockResolvedValue(entradaDatos)
      decisionService.crear.mockResolvedValue({ id: '0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: '0001' })

      const idTramitePaso = 'tp0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        idUsuarioSolicitante: 'us0001',
      })
      const body = {
        monto: 'Bs. 10.000',
        precio: '10',
      }
      const result = await service.forzarEjecucion(
        idTramitePaso,
        nodoTarea,
        tramiteCertificacion,
        body,
        {} as SesionDto
      )
      const entradaEsperada = {
        entrada: {
          contexto: entradaDatos.contextoExterno,
          configuracion: nodoTarea.configuracion,
        },
        respuesta: {
          finalizado: true,
          estado: EstadoTarea.TAREA_FORZADA,
          mensaje: 'Tareas procesadas con éxito',
          datos: body,
        },
        tipo: TipoEvaluacion.DATOS_SALIDA,
        idTramitePaso,
      }
      expect(decisionService.crear).toHaveBeenCalledWith(
        entradaEsperada,
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })
  })
})
