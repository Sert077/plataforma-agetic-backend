import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { Test, TestingModule } from '@nestjs/testing'
import { MensajeriaMapper } from './mensajeria-mapper'

const nodoMock = new Nodo({
  nombre: 'Enviar notificación',
  tipo: NodoTipo.MENSAJERIA,
  configuracion: {
    mensaje: {
      destinatario: {
        origen: 'QWE.RTY.correo',
        estatico: false,
        destino: 'correo',
      },
    },
    mapeoConfig: [
      {
        origen: 'ABC.MNO.nombreCompleto',
        estatico: false,
        destino: 'nombreCompleto',
      },
      {
        origen: 'ABC.FGH.nroDocumento',
        estatico: false,
        destino: 'nroDocumento',
      },
    ],
  },
})

describe('MensajeriaMapper', () => {
  let service: MensajeriaMapper

  const nodoMensajeria = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MensajeriaMapper,
        {
          provide: IOPService,
          useValue: {},
        },
      ],
    }).compile()

    service = module.get<MensajeriaMapper>(MensajeriaMapper)
  })

  describe('obtenerCodigosOrigenes', () => {
    it('debería retornar una lista de códigos de nodos anteriores', () => {
      const result = service.obtenerCodigosOrigenes(nodoMensajeria)
      expect(result).toEqual(['ABC', 'QWE'])
    })
  })

  describe('obtenerDatosEntrada', () => {
    it('debería retornar un objeto con los datos de entrada para el nodo', async () => {
      const datosOrigen = {
        ABC: {
          MNO: { nombreCompleto: 'Juan Perez' },
          FGH: { nroDocumento: '70065900' },
        },
        QWE: {
          RTY: { correo: 'juan.perez@example.com' },
        },
      }
      const result = await service.obtenerDatosEntrada(
        nodoMensajeria,
        datosOrigen
      )

      const resultadoEsperado = {
        correoDestinatario: 'juan.perez@example.com',
        contextoCuerpo: {
          nombreCompleto: 'Juan Perez',
          nroDocumento: '70065900',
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
