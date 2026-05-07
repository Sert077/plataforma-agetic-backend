import { Test, TestingModule } from '@nestjs/testing'
import { FormPeticionService } from './form-peticion.service'
import { PeticionService } from './peticion.service'
import { IOPService } from '@/core/external-services/iop/iop.service'

import { DataIntegrity } from './validacion/util/integridad-datos'
import { CategoriaPeticion } from '@/common/constants'
import { TipoPeticionEnum } from '../constants'

jest.mock('@/common/utils/mapper', () => ({
  mapearObjeto: jest.fn((obj) => ({ ...obj, mapped: true })),
  // eslint-disable-next-line
  obtenerLista: jest.fn((respuesta, ruta) => respuesta.respuesta ?? respuesta),
}))
jest.mock('../util/peticion', () => ({
  generarRutaDinamica: jest.fn(() => '/ruta/mock'),
}))

describe('FormPeticionService', () => {
  let service: FormPeticionService
  let peticionServiceMock: jest.Mocked<PeticionService>
  let iopServiceMock: jest.Mocked<IOPService>

  const mockPeticion = {
    idEntidad: 'ent1',
    codigo: 'COD1',
    urlBase: 'http://base/',
    urlRecurso: 'resource',
    metodo: 'GET',
    encabezados: {},
    tipo: 'NORMAL',
    categoria: CategoriaPeticion.RECUPERACION,
    configuracion: {
      rutaListaOrigen: 'data',
      mapeoConfig: { id: 'id' },
      mensajes: { exito: 'OK' },
      evaluarRespuesta: true,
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
  } as any

  beforeEach(async () => {
    peticionServiceMock = {
      obtenerPorId: jest.fn(),
      ejecutarServicio: jest.fn(),
      ejecutarServicioCifrado: jest.fn(),
      evaluarRespuesta: jest.fn(),
    } as any

    iopServiceMock = {
      crear: jest.fn().mockResolvedValue({ id: 'iop1' }),
    } as any

    jest.spyOn(DataIntegrity, 'createHash').mockReturnValue('hash-mock')

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FormPeticionService,
        { provide: PeticionService, useValue: peticionServiceMock },
        { provide: IOPService, useValue: iopServiceMock },
      ],
    }).compile()

    service = module.get<FormPeticionService>(FormPeticionService)
  })

  describe('obtenerOpcionesDinamicas', () => {
    it('usa obtenerOpcionesNormal si no es cifrado', async () => {
      peticionServiceMock.obtenerPorId.mockResolvedValue(mockPeticion)
      peticionServiceMock.ejecutarServicio.mockResolvedValue([{ id: 1 }])

      const result = await service.obtenerOpcionesDinamicas('id1', {
        parametros: {},
        parametrosRuta: {},
      } as any)

      expect(peticionServiceMock.ejecutarServicio).toHaveBeenCalled()
      expect(result[0]).toHaveProperty('mapped', true)
    })

    it('usa obtenerOpcionesCifrado si es cifrado', async () => {
      const peticionCifrada = {
        ...mockPeticion,
        tipo: TipoPeticionEnum.CIFRADO,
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
      }
      peticionServiceMock.obtenerPorId.mockResolvedValue(peticionCifrada)
      peticionServiceMock.ejecutarServicioCifrado.mockResolvedValue([{ id: 2 }])

      const result = await service.obtenerOpcionesDinamicas('id1', {
        parametros: {},
        parametrosRuta: {},
      } as any)

      expect(peticionServiceMock.ejecutarServicioCifrado).toHaveBeenCalled()
      expect(result[0]).toHaveProperty('mapped', true)
    })
  })

  describe('ejecutarAccionDinamica', () => {
    it('ejecuta acción normal', async () => {
      peticionServiceMock.obtenerPorId.mockResolvedValue(mockPeticion)
      peticionServiceMock.ejecutarServicio.mockResolvedValue({ data: 1 })

      const result = await service.ejecutarAccionDinamica(
        'id1',
        { parametros: {}, parametrosRuta: {}, body: {} } as any,
        'user1'
      )

      expect(result).toEqual({
        iop: 'iop1',
        mensaje: 'OK',
        resultado: { data: 1 },
      })
      expect(iopServiceMock.crear).toHaveBeenCalled()
    })

    it('ejecuta acción cifrada', async () => {
      const peticionCifrada = {
        ...mockPeticion,
        tipo: TipoPeticionEnum.CIFRADO,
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
      }
      peticionServiceMock.obtenerPorId.mockResolvedValue(peticionCifrada)
      peticionServiceMock.ejecutarServicioCifrado.mockResolvedValue({ data: 2 })

      const result = await service.ejecutarAccionDinamica(
        'id1',
        { parametros: {}, parametrosRuta: {}, body: {} } as any,
        'user1'
      )

      expect(result).toEqual({
        iop: 'iop1',
        mensaje: undefined,
        resultado: { data: 2 },
      })
      expect(iopServiceMock.crear).toHaveBeenCalled()
    })
  })

  describe('obtenerOpcionesNormal', () => {
    it('mapea lista si es array', async () => {
      peticionServiceMock.ejecutarServicio.mockResolvedValue([{ id: 10 }])
      const result = await service.obtenerOpcionesNormal(mockPeticion, {
        parametros: {},
        parametrosRuta: {},
      } as any)

      expect(result[0]).toHaveProperty('mapped', true)
    })
  })

  describe('obtenerOpcionesCifrado', () => {
    it('mapea lista si es array', async () => {
      peticionServiceMock.ejecutarServicioCifrado.mockResolvedValue([
        { id: 20 },
      ])
      const result = await service.obtenerOpcionesCifrado(
        { ...mockPeticion, tipo: TipoPeticionEnum.CIFRADO },
        { parametros: {}, parametrosRuta: {}, ref: 'r' } as any
      )

      expect(result[0]).toHaveProperty('mapped', true)
    })
  })

  describe('ejecutarAccionNormal', () => {
    it('crea IOP y devuelve resultado', async () => {
      peticionServiceMock.ejecutarServicio.mockResolvedValue({ ok: true })
      const result = await service.ejecutarAccionNormal(
        mockPeticion,
        { parametros: {}, parametrosRuta: {}, body: {} } as any,
        'user1'
      )

      expect(iopServiceMock.crear).toHaveBeenCalled()
      expect(result).toHaveProperty('resultado')
    })
  })

  describe('ejecutarAccionCifrado', () => {
    it('crea IOP y devuelve resultado', async () => {
      peticionServiceMock.ejecutarServicioCifrado.mockResolvedValue({
        ok: true,
      })
      const result = await service.ejecutarAccionCifrado(
        { ...mockPeticion, tipo: TipoPeticionEnum.CIFRADO },
        { parametros: {}, parametrosRuta: {}, body: {}, ref: 'ref1' } as any,
        'user1'
      )

      expect(iopServiceMock.crear).toHaveBeenCalled()
      expect(result).toHaveProperty('resultado')
    })
  })
})
