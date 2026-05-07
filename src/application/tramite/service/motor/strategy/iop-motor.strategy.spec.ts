import { Peticion } from '@/application/entidad/entity'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { NotificacionService } from '@/application/tramite/notificacion/notificacion.service'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import {
  CategoriaPeticion,
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { BadRequestException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { DecisionService } from '../../decision.service'
import { TramiteNotificacionService } from '../../tramite-notificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { IOPPasoStrategy } from './iop-motor.strategy'
import { MapperService } from '../../mapper/mapper.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { IOP } from '@/core/external-services/iop/iop.entity'
import { TramiteCertificacionTipo } from '@/application/tramite/constants'

const nodoMock = new Nodo({
  nombre: 'Interoperar datos',
  tipo: NodoTipo.IOP,
})

describe('IOPPasoStrategy', () => {
  let service: IOPPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let peticionService: jest.Mocked<PeticionService>
  let iopService: jest.Mocked<IOPService>
  let mapperService: jest.Mocked<MapperService>
  let notificacionService: jest.Mocked<NotificacionService>
  let tramiteNotificacionService: jest.Mocked<TramiteNotificacionService>

  const nodoIop = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IOPPasoStrategy,
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
          },
        },
        {
          provide: PeticionService,
          useValue: {
            obtenerPorId: jest.fn(),
            ejecutarServicio: jest.fn(),
            evaluarRespuesta: jest.fn(),
          },
        },
        {
          provide: IOPService,
          useValue: {
            crear: jest.fn(),
            obtenerPorIdTramitePaso: jest.fn(),
          },
        },
        {
          provide: MapperService,
          useValue: {
            obtenerDatosEntrada: jest.fn(),
          },
        },
        {
          provide: TramiteNotificacionService,
          useValue: {
            crear: jest.fn(),
          },
        },
        {
          provide: NotificacionService,
          useValue: {
            generarToken: jest.fn(),
          },
        },
        {
          provide: DecisionService,
          useValue: {
            crear: jest.fn(),
          },
        },
        {
          provide: TramiteCertificacionRepository,
          useValue: {
            acutalizar: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<IOPPasoStrategy>(IOPPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
    peticionService = module.get(PeticionService)
    iopService = module.get(IOPService)
    mapperService = module.get(MapperService)
    notificacionService = module.get(NotificacionService)
    tramiteNotificacionService = module.get(TramiteNotificacionService)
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
    it('debería retornar true si la ejecución fue exitosa, para una peticion de tipo RECUPERACION', async () => {
      const datosEntrada = {
        parametros: {},
        parametrosRuta: {},
        body: {
          nroDocumento: '12345678',
        },
      }
      const peticion = new Peticion({
        titulo: 'Validar Documento',
        urlBase: 'https://sinplu-fake.com/api',
        urlRecurso: '/validar-documento',
        codigo: 'SERV001',
        encabezados: [],
        metodo: 'POST',
        categoria: CategoriaPeticion.RECUPERACION,
        idEntidad: '0001',
      })
      const respuestaPeticion = {
        datos: {
          mensaje: 'OK',
        },
      }
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      notificacionService.generarToken.mockReturnValue('token')
      peticionService.evaluarRespuesta.mockReturnValue()
      iopService.crear.mockResolvedValue({ id: '0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: '0001' })
      peticionService.ejecutarServicio.mockResolvedValue(respuestaPeticion)

      const idTramitePaso = '0001'
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoIop,
        {} as TramiteCertificacion
      )

      expect(peticionService.ejecutarServicio).toHaveBeenCalledWith(
        peticion.idEntidad,
        {
          codigo: peticion.codigo,
          encabezados: peticion.encabezados,
          url: `${peticion.urlBase}${peticion.urlRecurso ?? ''}`,
          metodo: peticion.metodo,
          parametros: datosEntrada.parametros,
          parametrosRuta: datosEntrada.parametrosRuta,
          body: datosEntrada.body,
        },
        undefined
      )
      expect(iopService.crear).toHaveBeenCalledWith(
        {
          servicio: peticion.titulo,
          endpoint: `${peticion.urlBase}${peticion.urlRecurso ?? ''}`,
          entrada: datosEntrada,
          respuesta: respuestaPeticion,
          idTramitePaso,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })

    it('debería retornar false si la ejecución fue exitosa, para una peticion de tipo NOTIFICACION', async () => {
      const datosEntrada = {
        parametros: {},
        parametrosRuta: {},
        body: {
          nroDocumento: '12345678',
        },
      }
      const peticion = new Peticion({
        titulo: 'Validar Documento',
        urlBase: 'https://sinplu-fake.com/api',
        urlRecurso: '/validar-documento',
        codigo: 'SERV001',
        encabezados: [],
        metodo: 'POST',
        categoria: CategoriaPeticion.NOTIFICACION,
        idEntidad: '0001',
        configuracion: {
          notificacion: {
            tiempoEsperaDias: 1,
          },
          urlRedireccion: {
            origen: 'data.redirectUrl',
            estatico: false,
            destino: 'urlRedireccion',
          },
        },
      })
      const respuestaPeticion = {
        data: {
          redirectUrl: 'http://example.gob.bo',
        },
      }
      const tokenNotificacion = 'tokenNotificacion'
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      notificacionService.generarToken.mockReturnValue(tokenNotificacion)
      peticionService.evaluarRespuesta.mockReturnValue()
      iopService.crear.mockResolvedValue({ id: 'iop0001' })
      tramiteNotificacionService.crear.mockResolvedValue({ id: 'tn0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: 'tp0001' })
      peticionService.ejecutarServicio.mockResolvedValue(respuestaPeticion)

      const idTramitePaso = '0001'
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoIop,
        {} as TramiteCertificacion
      )

      expect(peticionService.ejecutarServicio).toHaveBeenCalledWith(
        peticion.idEntidad,
        {
          codigo: peticion.codigo,
          encabezados: peticion.encabezados,
          url: `${peticion.urlBase}${peticion.urlRecurso ?? ''}`,
          metodo: peticion.metodo,
          parametros: datosEntrada.parametros,
          parametrosRuta: datosEntrada.parametrosRuta,
          body: { ...datosEntrada.body, tokenNotificacion },
        },
        undefined
      )
      expect(tramiteNotificacionService.crear).toHaveBeenCalledWith(
        {
          urlRedireccion: respuestaPeticion.data.redirectUrl,
          tiempoEspera: peticion.configuracion.notificacion.tiempoEsperaDias,
          idTramitePaso,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(iopService.crear).toHaveBeenCalledWith(
        {
          servicio: peticion.titulo,
          endpoint: `${peticion.urlBase}${peticion.urlRecurso ?? ''}`,
          entrada: datosEntrada,
          respuesta: respuestaPeticion,
          idTramitePaso,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeFalsy()
    })

    it('debería retornar false si ocurrio un error en la ejecución', async () => {
      const datosEntrada = {
        parametros: {},
        parametrosRuta: {},
        body: {
          nroDocumento: '12345678',
        },
      }
      const peticion = new Peticion({
        titulo: 'Validar Documento',
        urlBase: 'https://sinplu-fake.com/api',
        urlRecurso: '/validar-documento',
        codigo: 'SERV001',
        encabezados: [],
        metodo: 'POST',
        categoria: CategoriaPeticion.RECUPERACION,
        idEntidad: '0001',
      })

      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      notificacionService.generarToken.mockReturnValue('token')
      peticionService.ejecutarServicio.mockRejectedValue(
        new BadRequestException('No se pudo contrastar los datos')
      )

      const idTramitePaso = '0001'
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoIop,
        {} as TramiteCertificacion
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
    it('debería retornar true si la ejecución fue exitosa, forzando la salida de datos', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
        tramitePasoActual: new TramitePaso({
          id: 'tp0001',
        }),
      })
      const datosEntrada = {
        parametros: {},
        parametrosRuta: {},
        body: {
          nroDocumento: '12345678',
        },
      }
      const peticion = new Peticion({
        titulo: 'Validar Documento',
        urlBase: 'https://sinplu-fake.com/api',
        urlRecurso: '/validar-documento',
        codigo: 'SERV001',
        encabezados: [],
        metodo: 'POST',
        categoria: CategoriaPeticion.RECUPERACION,
        idEntidad: '0001',
      })
      const iopPrimeraPeticion = new IOP({
        entrada: datosEntrada,
        respuesta: {
          datos: {
            mensaje: 'OK',
          },
        },
      })

      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      iopService.obtenerPorIdTramitePaso.mockResolvedValue(iopPrimeraPeticion)
      iopService.crear.mockResolvedValue({ id: '0001' })
      tramitePasoService.actualizar.mockResolvedValue({ id: '0001' })

      const idTramitePaso = '0001'
      const body = {
        respuestaPeticion: {
          mensaje: 'FINALIZADO',
        },
        respuestaNotificacion: {},
      }
      const result = await service.forzarEjecucion(
        idTramitePaso,
        nodoIop,
        tramiteCertificacion,
        body,
        {} as SesionDto
      )

      expect(iopService.crear).toHaveBeenCalledWith(
        {
          servicio: peticion.titulo,
          endpoint: `${peticion.urlBase}${peticion.urlRecurso ?? ''}`,
          entrada: datosEntrada,
          respuesta: body.respuestaPeticion,
          idTramitePaso,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })
  })
})
