import { Peticion } from '@/application/entidad/entity'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { TramiteNotificacion } from '@/application/tramite/entity/tramite-notificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { CategoriaPeticion } from '@/common/constants'
import { IOP } from '@/core/external-services/iop/iop.entity'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { Test, TestingModule } from '@nestjs/testing'
import { DecisionService } from '../../decision.service'
import { TramiteNotificacionService } from '../../tramite-notificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { IopMapper } from './iop-mapper'
import { EstadoIop } from '@/application/tramite/constants'
import { Decision } from '@/application/tramite/entity/decision.entity'

const nodoMock = new Nodo({
  nombre: 'Interoperar datos',
  tipo: NodoTipo.IOP,
  configuracion: {
    mapeoParams: [
      {
        origen: 'ABC.MNO.activo',
        estatico: false,
        destino: 'activo',
      },
    ],
    mapeoPathParams: [
      {
        origen: 'DEF.XYZ.categoria',
        estatico: false,
        destino: 'categoria',
      },
    ],
    mapeoBody: [
      {
        origen: 'FGH.HGT.nombre',
        estatico: false,
        destino: 'nombre',
      },
    ],
  },
  idRecurso: 'p0001',
})

describe('IopMapper', () => {
  let service: IopMapper
  let iopService: jest.Mocked<IOPService>
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let tramiteNotificacionService: jest.Mocked<TramiteNotificacionService>
  let peticionService: jest.Mocked<PeticionService>
  let decisionService: jest.Mocked<DecisionService>

  const nodoIop = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IopMapper,
        {
          provide: IOPService,
          useValue: {
            obtenerPorIdTramitePaso: jest.fn(),
            optenerPorIdTramitePasoError: jest.fn(),
          },
        },
        {
          provide: PeticionService,
          useValue: {
            obtenerPorId: jest.fn(),
          },
        },
        {
          provide: TramitePasoService,
          useValue: {
            obtenerInfoPasoPorId: jest.fn(),
            obtenerPasoNodoRecursoPeticion: jest.fn(),
          },
        },
        {
          provide: TramiteNotificacionService,
          useValue: {
            obtenerPorPaso: jest.fn(),
          },
        },
        {
          provide: DecisionService,
          useValue: {
            obtenerPorIdPaso: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<IopMapper>(IopMapper)
    tramitePasoService = module.get(TramitePasoService)
    tramiteNotificacionService = module.get(TramiteNotificacionService)
    iopService = module.get(IOPService)
    peticionService = module.get(PeticionService)
    decisionService = module.get(DecisionService)
  })

  describe('obtenerCodigosOrigenes', () => {
    it('debería retornar una lista de códigos de nodos anteriores', () => {
      const result = service.obtenerCodigosOrigenes(nodoIop)
      expect(result).toEqual(['ABC', 'DEF', 'FGH'])
    })
  })

  describe('obtenerDatosEntrada', () => {
    it('debería retornar un objeto con los datos de entrada para una petición', async () => {
      const datosOrigen = {
        ABC: { MNO: { activo: true } },
        DEF: { XYZ: { categoria: 'ADMINISTRADOR' } },
        FGH: { HGT: { nombre: 'Juan Perez' } },
      }
      const result = await service.obtenerDatosEntrada(nodoIop, datosOrigen)

      const resultadoEsperado = {
        parametros: { activo: true },
        parametrosRuta: { categoria: 'ADMINISTRADOR' },
        body: { nombre: 'Juan Perez' },
      }
      expect(result).toEqual(resultadoEsperado)
    })
  })

  describe('obtenerDatosSalida', () => {
    it('debería retornar la respuesta de una petición si la categoria es RECUPERACION', async () => {
      const iop = new IOP({
        id: '123',
        endpoint: 'http://localhost/contrastar',
        respuesta: {
          nombre: 'Juan Perez',
          nroDocumento: '123',
        },
      })
      const peticion = new Peticion({
        id: '123',
        categoria: CategoriaPeticion.RECUPERACION,
      })
      tramitePasoService.obtenerPasoNodoRecursoPeticion.mockResolvedValue({
        tramitePaso: {} as TramitePaso,
        nodo: nodoIop,
        peticion: peticion,
      })
      iopService.obtenerPorIdTramitePaso.mockResolvedValue(iop)

      const result = await service.obtenerDatosSalida('0001')

      expect(result).toEqual(iop.respuesta)
    })

    it('debería retornar el body de una notificación si la categoria es NOTIFICACION', async () => {
      const peticion = new Peticion({
        id: '123',
        categoria: CategoriaPeticion.NOTIFICACION,
      })
      const tramiteNotificacion = new TramiteNotificacion({
        id: '123',
        notificacion: {
          estado: 'PAGADO',
        },
      })
      tramitePasoService.obtenerPasoNodoRecursoPeticion.mockResolvedValue({
        tramitePaso: {} as TramitePaso,
        nodo: nodoIop,
        peticion: peticion,
      })
      tramiteNotificacionService.obtenerPorPaso.mockResolvedValue(
        tramiteNotificacion
      )

      const result = await service.obtenerDatosSalida('0001')

      expect(result).toEqual(tramiteNotificacion.notificacion)
    })
  })

  describe('obtenerEstructuraSalida', () => {
    it('debería retornar la estructura de salida', async () => {
      const peticion = new Peticion({
        id: '123',
        categoria: CategoriaPeticion.NOTIFICACION,
        respuesta: [
          {
            id: 'G80E8FA6ZB',
            tipo: 'boolean',
            campos: [],
            nombre: 'finalizado',
            titulo: 'Finalizado',
            requerido: true,
          },
        ],
        configuracion: {
          notificacion: {
            body: [
              {
                id: 'G80E8FA6ZB',
                tipo: 'boolean',
                campos: [],
                nombre: 'finalizado',
                titulo: 'Finalizado',
                requerido: true,
              },
              {
                id: 'PHOPTTYU4I',
                tipo: 'boolean',
                campos: [],
                nombre: 'contrastado',
                titulo: 'Contrastado',
                requerido: true,
              },
            ],
          },
        },
      })

      peticionService.obtenerPorId.mockResolvedValue(peticion)

      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        estadoEditable: EstadoIop.PETICION_FALLIDA,
      })
      const result = await service.obtenerEstructuraSalida(tramitePaso, nodoIop)

      const respuestaEsperada = {
        estructura: [
          {
            campos: [{ campos: [], nombre: 'finalizado', tipo: 'boolean' }],
            nombre: 'respuestaPeticion',
            tipo: 'object',
          },
          {
            campos: [
              { campos: [], nombre: 'finalizado', tipo: 'boolean' },
              { campos: [], nombre: 'contrastado', tipo: 'boolean' },
            ],
            nombre: 'respuestaNotificacion',
            tipo: 'object',
          },
        ],
        json: {
          respuestaNotificacion: { contrastado: null, finalizado: null },
          respuestaPeticion: { finalizado: null },
        },
      }
      expect(result).toEqual(respuestaEsperada)
    })
  })

  describe('obtenerRespuestaError', () => {
    it('debería retornar la entrada y respuesta de petición', async () => {
      const peticion = new Peticion({
        id: '123',
        categoria: CategoriaPeticion.NOTIFICACION,
      })
      const tramitePaso = new TramitePaso({
        id: 'tp0001',
        nodo: new Nodo({ id: 'n0001', tipo: NodoTipo.IOP, idRecurso: 'p0001' }),
      })
      const iop = new IOP({
        entrada: {
          ci: '123',
        },
        respuesta: {
          finalizado: false,
          mensaje: 'No se encontró la persona en el SEGIP',
        },
      })
      const decision = new Decision({
        respuesta: {
          finalizado: false,
          mensaje: 'El tiempo de notificación se ha agotado',
        },
      })
      tramitePasoService.obtenerInfoPasoPorId.mockResolvedValue(tramitePaso)
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      iopService.optenerPorIdTramitePasoError.mockResolvedValue(iop)
      decisionService.obtenerPorIdPaso.mockResolvedValue(decision)

      const result = await service.obtenerRespuestaError('tp0001')

      const respuestaEsperada = {
        entrada: {
          entradaPeticion: iop.entrada,
        },
        salida: {
          respuestaNotificacion: decision.respuesta,
          respuestaPeticion: iop.respuesta,
        },
      }
      expect(result).toEqual(respuestaEsperada)
    })
  })
})
