import { EntidadService } from '@/application/entidad/service/entidad.service'
import { Nodo, Conexion } from '@/application/flujo/entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { Tramite } from '@/application/tramite/entity/tramite.entity'
import {
  StatusBandejaTramitePaso,
  ESTADO_EDITABLE_INICIAL,
  siteName,
} from '@/common/constants'
import { TemplateEmailService } from '@/common/templates/templates-email.service'
import { insertarValoresATemplate } from '@/common/utils/template'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { MensajeriaService } from '@/core/external-services/mensajeria/mensajeria.service'
import { logoAgetic } from '@/templates/imageBase64'
import { TestingModule, Test } from '@nestjs/testing'
import { TramitePasoService } from '../../tramite-paso.service'
import { MensajeriaPasoStrategy } from './mensajeria-motor.strategy'
import { MapperService } from '../../mapper/mapper.service'
import { Entidad } from '@/application/entidad/entity'
import { SesionDto } from '@/common/dto/sesion.dto'

const nodoMock = new Nodo({
  nombre: 'Enviar correo',
  descripcion: 'Componente para envío de mensajes',
  configuracion: {
    mensaje: {
      destinatario: {
        estatico: false,
        origen: 'SSNDTSOLICITANTE.ssndtCorreo',
        destino: 'correo',
      },
      asunto: 'FINALIZACION TRÁMITE',
      contenido:
        '<p>Hola <span class="mention-class" data-type="mention" data-id="{nombreCompleto}}">{{nombreCompleto}}</span> su trámite ha finalizado.</p>',
    },
    mapeoConfig: [
      {
        destino: 'nombreCompleto',
        origen: 'SSNDTSOLICITANTE.ssndtNombreCompleto',
        estatico: false,
      },
    ],
  },
})

describe('MensajeriaPasoStrategy', () => {
  let service: MensajeriaPasoStrategy
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let mapperService: jest.Mocked<MapperService>
  let mensajeriaService: jest.Mocked<MensajeriaService>
  let entidadService: jest.Mocked<EntidadService>

  const nodoMensajeria = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MensajeriaPasoStrategy,
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
          },
        },

        {
          provide: IOPService,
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
          provide: MensajeriaService,
          useValue: {
            sendEmailPTC1: jest.fn(),
            getUrlMensajeria: jest.fn(),
          },
        },
        {
          provide: EntidadService,
          useValue: {
            obtenerImagenes: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<MensajeriaPasoStrategy>(MensajeriaPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
    mapperService = module.get(MapperService)
    mensajeriaService = module.get(MensajeriaService)
    entidadService = module.get(EntidadService)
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
    it('debería retornar true si se envió el correo con exito', async () => {
      const datosEntrada = {
        correoDestinatario: 'juan.perez@mail.com',
        contextoCuerpo: {
          nombreCompleto: 'Juan Perez Torrez',
        },
      }
      const imagenes = {
        logo: { base64: 'logoBase64' },
        marca: { base64: 'marcaBase64' },
      }
      const urlMensajeria = 'https://mensajeria.com/correo'
      const cuerpoHtml = insertarValoresATemplate(
        nodoMensajeria.configuracion.mensaje.contenido,
        datosEntrada.contextoCuerpo
      )
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      entidadService.obtenerImagenes.mockResolvedValue(imagenes)
      mensajeriaService.getUrlMensajeria.mockReturnValue(urlMensajeria)
      mensajeriaService.sendEmailPTC1.mockResolvedValue({
        finalizado: true,
      })

      const idTramitePaso = '0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Legalización de documentos',
          entidad: new Entidad({ id: 'e0001' }),
        }),
      })
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoMensajeria,
        tramiteCertificacion
      )

      const templateHtml = TemplateEmailService.armarPlantillaMensajePTC(
        cuerpoHtml,
        tramiteCertificacion.tramite.nombre,
        siteName,
        imagenes.logo.base64,
        logoAgetic
      )
      expect(mensajeriaService.sendEmailPTC1).toHaveBeenCalledWith({
        para: [datosEntrada.correoDestinatario],
        asunto: nodoMensajeria.configuracion.mensaje.asunto,
        contenido: templateHtml,
      })
      expect(result).toBeTruthy()
    })

    it('debería retornar false si ocurrio un error al enviar el correo', async () => {
      const datosEntrada = {
        correoDestinatario: 'juan.perez@mail.com',
        contextoCuerpo: {
          nombreCompleto: 'Juan Perez Torrez',
        },
      }
      const imagenes = {
        logo: { base64: 'logoBase64' },
        marca: { base64: 'marcaBase64' },
      }
      const urlMensajeria = 'https://mensajeria.com/correo'
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      entidadService.obtenerImagenes.mockResolvedValue(imagenes)
      mensajeriaService.getUrlMensajeria.mockReturnValue(urlMensajeria)
      mensajeriaService.sendEmailPTC1.mockImplementation(() => {
        throw new Error('Error al enviar el correo')
      })

      const idTramitePaso = '0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Legalización de documentos',
          entidad: new Entidad({ id: 'e0001' }),
        }),
      })
      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoMensajeria,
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
    it('debería retornar true si se envió el correo con exito, forzando la salida de datos', async () => {
      const datosEntrada = {
        correoDestinatario: 'juan.perez@mail.com',
        contextoCuerpo: {
          nombreCompleto: 'Juan Perez Torrez',
        },
      }
      const imagenes = {
        logo: { base64: 'logoBase64' },
        marca: { base64: 'marcaBase64' },
      }
      const urlMensajeria = 'https://mensajeria.com/correo'
      const cuerpoHtml = insertarValoresATemplate(
        nodoMensajeria.configuracion.mensaje.contenido,
        datosEntrada.contextoCuerpo
      )
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      entidadService.obtenerImagenes.mockResolvedValue(imagenes)
      mensajeriaService.getUrlMensajeria.mockReturnValue(urlMensajeria)
      mensajeriaService.sendEmailPTC1.mockResolvedValue({
        finalizado: true,
      })

      const idTramitePaso = '0001'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Legalización de documentos',
          entidad: new Entidad({ id: 'e0001' }),
        }),
      })
      const body = {
        correo: 'juanperez@mail.com',
      }
      const result = await service.forzarEjecucion(
        idTramitePaso,
        nodoMensajeria,
        tramiteCertificacion,
        body,
        {} as SesionDto
      )

      const templateHtml = TemplateEmailService.armarPlantillaMensajePTC(
        cuerpoHtml,
        tramiteCertificacion.tramite.nombre,
        siteName,
        imagenes.logo.base64,
        logoAgetic
      )
      expect(mensajeriaService.sendEmailPTC1).toHaveBeenCalledWith({
        para: [body.correo],
        asunto: nodoMensajeria.configuracion.mensaje.asunto,
        contenido: templateHtml,
      })
      expect(result).toBeTruthy()
    })
  })
})
