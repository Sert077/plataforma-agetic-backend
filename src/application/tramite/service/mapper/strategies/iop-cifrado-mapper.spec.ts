import { Peticion } from '@/application/entidad/entity'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { CategoriaPeticion } from '@/common/constants'
import { IOP } from '@/core/external-services/iop/iop.entity'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { Test, TestingModule } from '@nestjs/testing'
import { DecisionService } from '../../decision.service'
import { TramiteNotificacionService } from '../../tramite-notificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { IopCifradoMapper } from './iop-cifrado-mapper'
import { EstadoIop } from '@/application/tramite/constants'

const nodoMock = new Nodo({
  nombre: 'Interoperar datos',
  tipo: NodoTipo.IOP_CIFRADO,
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

describe('IopCifradoMapper', () => {
  let service: IopCifradoMapper
  let iopService: jest.Mocked<IOPService>
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let peticionService: jest.Mocked<PeticionService>

  const nodoIop = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IopCifradoMapper,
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
            obtenerPasoNodoRecursoPeticion: jest.fn(),
            obtenerInfoPasoPorId: jest.fn(),
          },
        },
        {
          provide: TramiteNotificacionService,
          useValue: {},
        },
        {
          provide: DecisionService,
          useValue: {
            obtenerPorIdPaso: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<IopCifradoMapper>(IopCifradoMapper)
    tramitePasoService = module.get(TramitePasoService)
    iopService = module.get(IOPService)
    peticionService = module.get(PeticionService)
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
    it('debería retornar la respuesta de una petición', async () => {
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
  })

  describe('obtenerEstructuraSalida', () => {
    it('debería retornar la estructura de salida', async () => {
      const peticion = new Peticion({
        id: '123',
        categoria: CategoriaPeticion.RECUPERACION,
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
        ],
        json: {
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
        categoria: CategoriaPeticion.RECUPERACION,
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
      tramitePasoService.obtenerInfoPasoPorId.mockResolvedValue(tramitePaso)
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      iopService.optenerPorIdTramitePasoError.mockResolvedValue(iop)

      const result = await service.obtenerRespuestaError('tp0001')

      const respuestaEsperada = {
        entrada: {
          entradaPeticion: iop.entrada,
        },
        salida: {
          respuestaPeticion: iop.respuesta,
        },
      }
      expect(result).toEqual(respuestaEsperada)
    })
  })
})
