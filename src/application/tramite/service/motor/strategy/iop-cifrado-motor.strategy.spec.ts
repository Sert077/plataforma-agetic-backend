import { RefDto } from '@/application/entidad/dtos/cifrado.dto'
import { Peticion } from '@/application/entidad/entity'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { TramiteCertificacionTipo } from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import {
  CategoriaPeticion,
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { BadRequestException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { IOPCifradoPasoStrategy } from './iop-cifrado-motor.strategy'
import { MapperService } from '../../mapper/mapper.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { IOP } from '@/core/external-services/iop/iop.entity'

const nodoMock = new Nodo({
  nombre: 'Interoperar datos',
  tipo: NodoTipo.IOP,
})

describe('IOPCifradoPasoStrategy', () => {
  let service: IOPCifradoPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let peticionService: jest.Mocked<PeticionService>
  let iopService: jest.Mocked<IOPService>
  let mapperService: jest.Mocked<MapperService>
  let tramiteCertificacionService: jest.Mocked<TramiteCertificacionService>

  const nodoIop = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IOPCifradoPasoStrategy,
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
            ejecutarServicioCifrado: jest.fn(),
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
          provide: TramiteCertificacionService,
          useValue: {
            obtenerRefTramite: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<IOPCifradoPasoStrategy>(IOPCifradoPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
    peticionService = module.get(PeticionService)
    iopService = module.get(IOPService)
    mapperService = module.get(MapperService)
    tramiteCertificacionService = module.get(TramiteCertificacionService)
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
    it('debería retornar true si la ejecución fue exitosa', async () => {
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tipo: TramiteCertificacionTipo.PRODUCCION,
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
        urlBase: 'https://segip-fake.com/api',
        urlRecurso: '/validar-documento',
        codigo: 'SERV001',
        encabezados: [],
        metodo: 'POST',
        categoria: CategoriaPeticion.RECUPERACION,
        idEntidad: '0001',
        configuracion: {
          iop: {
            llavePrivadaConsumidor: {
              label: 'Llave privada',
              value: 'lpc0001',
            },
            llavePublicaPublicador: {
              label: 'Llave pública',
              value: 'lpp0001',
            },
            consultaDatosSolicitante: false,
          },
        },
      })
      const refTramite: RefDto = {
        idSolicitud: 's0001',
        codTramite: 'MINEDY/KAJDFA/2025',
        nroTramite: '56',
        usuario: 'usuario.ejemplo',
        idEntidadConsumidora: '59',
        personas: [],
      }
      const respuestaPeticion = {
        datos: {
          mensaje: 'OK',
        },
      }
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      tramiteCertificacionService.obtenerRefTramite.mockResolvedValue(
        refTramite
      )
      peticionService.ejecutarServicioCifrado.mockResolvedValue(
        respuestaPeticion
      )
      peticionService.evaluarRespuesta.mockReturnValue()
      iopService.crear.mockResolvedValue({ id: 'iop0001' })
      tramitePasoService.actualizar.mockResolvedValue({} as any)

      const idTramitePaso = '0001'
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoIop,
        tramiteCertificacion
      )

      expect(peticionService.ejecutarServicioCifrado).toHaveBeenCalledWith(
        peticion.idEntidad,
        {
          codigo: peticion.codigo,
          encabezados: peticion.encabezados,
          url: `${peticion.urlBase}${peticion.urlRecurso ?? ''}`,
          metodo: peticion.metodo,
          parametros: datosEntrada.parametros,
          parametrosRuta: datosEntrada.parametrosRuta,
          body: datosEntrada.body,
          ref: refTramite,
          llaves: {
            llavePrivadaConsumidor: 'lpc0001',
            llavePublicaPublicador: 'lpp0001',
          },
        },
        undefined
      )
      expect(iopService.crear).toHaveBeenCalledWith(
        {
          servicio: peticion.titulo,
          endpoint: `${peticion.urlBase}${peticion.urlRecurso ?? ''}`,
          entrada: { ...datosEntrada, ref: refTramite },
          respuesta: respuestaPeticion,
          idTramitePaso,
        },
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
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
        urlBase: 'https://segip-fake.com/api',
        urlRecurso: '/validar-documento',
        codigo: 'SERV001',
        encabezados: [],
        metodo: 'POST',
        categoria: CategoriaPeticion.RECUPERACION,
        idEntidad: '0001',
        configuracion: {
          iop: {
            llavePrivadaConsumidor: {
              label: 'Llave privada',
              value: 'lpc0001',
            },
            llavePublicaPublicador: {
              label: 'Llave pública',
              value: 'lpp0001',
            },
          },
        },
      })

      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      peticionService.obtenerPorId.mockResolvedValue(peticion)
      peticionService.ejecutarServicioCifrado.mockRejectedValue(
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
        urlBase: 'https://segip-fake.com/api',
        urlRecurso: '/validar-documento',
        codigo: 'SERV001',
        encabezados: [],
        metodo: 'POST',
        categoria: CategoriaPeticion.RECUPERACION,
        idEntidad: '0001',
        configuracion: {
          iop: {
            llavePrivadaConsumidor: {
              label: 'Llave privada',
              value: 'lpc0001',
            },
            llavePublicaPublicador: {
              label: 'Llave pública',
              value: 'lpp0001',
            },
          },
        },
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
