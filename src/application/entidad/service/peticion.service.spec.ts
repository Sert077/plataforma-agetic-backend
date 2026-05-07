import { Test, TestingModule } from '@nestjs/testing'
import { HttpService } from '@nestjs/axios'
import { of, throwError } from 'rxjs'
import { AxiosResponse } from 'axios'
import {
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common'

import { PeticionService } from './peticion.service'
import { PeticionRepository, FormularioRepository } from '../repository'
import { CredencialService } from './credencial.service'
import { ConfigService } from '@nestjs/config'
import { SegipService } from '@/core/external-services/iop/segip/segip.service'
import { EvaluadorExpresionService } from './evaluador-expresion.service'
import { CifradorHibridoService } from './cifrador-hibrido.service'
import { EntidadArbolService } from './entidad-arbol.service'

// 🔹 mocks básicos
const peticionRepositoryMock = {
  obtenerPorId: jest.fn(),
  obtenerPorIdYEntidad: jest.fn(),
  listar: jest.fn(),
  crear: jest.fn(),
  actualizar: jest.fn(),
  obtenerPorCodigo: jest.fn(),
  servicioEnUso: jest.fn(),
}
const formularioRepositoryMock = {
  buscarMontoServicio: jest.fn(),
}
const httpServiceMock = {
  request: jest.fn(),
}
const credencialServiceMock = {
  crear: jest.fn(),
  obtenerPorId: jest.fn(),
}
const configServiceMock = { get: jest.fn() }
const segipServiceMock = {
  obtenerParametros: jest.fn(),
  validarRespuesta: jest.fn(),
}
const evaluadorExpresionServiceMock = {
  evaluarExpresion: jest.fn(),
  validarExpresionesJson: jest.fn(),
}
const cifradorHibridoServiceMock = {
  cifrar: jest.fn(),
  verificar: jest.fn(),
  descifrar: jest.fn(),
}
const entidadArbolServiceMock = {
  obtenerEntidadPadre: jest.fn(),
}

describe('PeticionService', () => {
  let service: PeticionService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PeticionService,
        { provide: PeticionRepository, useValue: peticionRepositoryMock },
        { provide: FormularioRepository, useValue: formularioRepositoryMock },
        { provide: HttpService, useValue: httpServiceMock },
        { provide: CredencialService, useValue: credencialServiceMock },
        { provide: ConfigService, useValue: configServiceMock },
        { provide: SegipService, useValue: segipServiceMock },
        {
          provide: EvaluadorExpresionService,
          useValue: evaluadorExpresionServiceMock,
        },
        {
          provide: CifradorHibridoService,
          useValue: cifradorHibridoServiceMock,
        },
        { provide: EntidadArbolService, useValue: entidadArbolServiceMock },
      ],
    }).compile()

    service = module.get<PeticionService>(PeticionService)

    jest.clearAllMocks()
  })

  describe('obtenerPorId', () => {
    it('devuelve una petición si existe', async () => {
      peticionRepositoryMock.obtenerPorId.mockResolvedValue({ id: '123' })
      const result = await service.obtenerPorId('123')
      expect(result).toEqual({ id: '123' })
    })

    it('lanza NotFoundException si no existe', async () => {
      peticionRepositoryMock.obtenerPorId.mockResolvedValue(null)
      await expect(service.obtenerPorId('123')).rejects.toThrow(
        NotFoundException
      )
    })
  })

  describe('listar', () => {
    it('mapea los campos de la petición', async () => {
      peticionRepositoryMock.listar.mockResolvedValue([
        [
          {
            id: '1',
            estado: 'ACTIVO',
            titulo: 'Test',
            descripcion: 'Desc',
            categoria: 'CAT',
            urlBase: 'http://url',
            urlRecurso: '/test',
            metodo: 'GET',
            tipo: 'NORMAL',
            configuracion: { accion: 'ACCION', iop: { test: {} } },
          },
        ],
        1,
      ])

      const result = await service.listar(
        {} as any,
        {
          idEntidad: 'ent1',
          usuarioAuditoria: 'usr',
        } as any
      )
      expect(result[0][0]).toMatchObject({
        id: '1',
        titulo: 'Test',
        accion: 'ACCION',
        configuracion: { iop: { test: {} } },
      })
    })
  })

  describe('crear', () => {
    it('lanza error si es cifrado y falta iop', async () => {
      await expect(
        service.crear(
          {
            titulo: 'Petición',
            tipo: 'CIFRADO',
            categoria: 'TEST',
            urlBase: 'http://base',
            metodo: 'GET',
            configuracion: {},
          } as any,
          { idEntidad: 'ent', usuarioAuditoria: 'usr' } as any
        )
      ).rejects.toThrow(BadRequestException)
    })

    it('crea correctamente una petición', async () => {
      peticionRepositoryMock.crear.mockResolvedValue({ id: 'pet1' })
      const result = await service.crear(
        {
          titulo: 'Petición',
          tipo: 'NORMAL',
          categoria: 'TEST',
          urlBase: 'http://base.com',
          metodo: 'GET',
          configuracion: {},
        } as any,
        { idEntidad: 'ent', usuarioAuditoria: 'usr' } as any
      )
      expect(result).toEqual({ id: 'pet1' })
    })
  })

  describe('ejecutarPeticion', () => {
    it('retorna respuesta exitosa', async () => {
      const axiosResponse: Partial<AxiosResponse> = {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
      }
      httpServiceMock.request.mockReturnValue(of(axiosResponse))

      const result = await service.ejecutarPeticion('ent', {
        url: 'http://test',
        metodo: 'GET',
        encabezados: [],
      } as any)

      expect(result.codigo).toBe(200)
      expect(result.datos).toEqual({ ok: true })
    })

    it('captura error de axios con response', async () => {
      const axiosError = {
        isAxiosError: true,
        response: {
          status: 400,
          statusText: 'Bad Request',
          data: { error: 'fail' },
          headers: {},
        },
      }
      httpServiceMock.request.mockReturnValue(throwError(() => axiosError))

      const result = await service.ejecutarPeticion('ent', {
        url: 'http://test',
        metodo: 'POST',
        encabezados: [],
      } as any)

      expect(result.codigo).toBe(400)
      expect(result.datos).toEqual({ error: 'fail' })
    })
  })

  describe('evaluarRespuesta', () => {
    it('lanza ConflictException si expresión no es válida', () => {
      evaluadorExpresionServiceMock.evaluarExpresion.mockReturnValue({
        valido: false,
        mapeoConfig: [],
      })
      expect(() =>
        service.evaluarRespuesta({}, {
          configuracion: { evaluador: { mapeoConfig: [] } },
        } as any)
      ).toThrow(ConflictException)
    })

    it('lanza NotFoundException si evaluación es false', () => {
      evaluadorExpresionServiceMock.evaluarExpresion.mockReturnValue({
        valido: true,
        evaluacion: false,
      })
      expect(() =>
        service.evaluarRespuesta({}, {
          configuracion: {
            evaluador: { mapeoConfig: [], expresion: '1==1' },
            mensajes: { error: 'fallo' },
          },
        } as any)
      ).toThrow(NotFoundException)
    })

    it('no lanza si evaluación es exitosa', () => {
      evaluadorExpresionServiceMock.evaluarExpresion.mockReturnValue({
        valido: true,
        evaluacion: true,
      })
      expect(() =>
        service.evaluarRespuesta({ ok: true }, {
          configuracion: { evaluador: { mapeoConfig: [], expresion: '1==1' } },
        } as any)
      ).not.toThrow()
    })
  })
})
