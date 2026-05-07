import { Test, TestingModule } from '@nestjs/testing'
import { TramiteCertificacionRepository } from '../repository/tramite-certificacion.repository'
import { TramitePasoRepository } from '../repository/tramite-paso.repository'
import { MapperService } from './mapper/mapper.service'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { TramiteMotorService1 } from './motor/tramite-motor.service'
import { NotFoundException, PreconditionFailedException } from '@nestjs/common'
import { TramiteSupervisoService } from './tramite-supervisor.service'
import * as EstructuraYJSON from '../util/EstructuraYJSON'

describe('TramiteSupervisoService', () => {
  let service: TramiteSupervisoService
  let tramiteCertificacionRepository: any
  let tramitePasoRepository: any
  let mapperService: any
  let conexionesService: any
  let tramiteMotorService1: any

  beforeEach(async () => {
    tramiteCertificacionRepository = { buscarPorId: jest.fn() }
    tramitePasoRepository = { obtenerPasoPorId: jest.fn() }
    mapperService = { obtenerInformacionErrorTramitePaso: jest.fn() }
    conexionesService = { obtenerNodosDestino: jest.fn() }
    tramiteMotorService1 = { DerivarPaso: jest.fn(), forzarPaso: jest.fn() }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteSupervisoService,
        {
          provide: TramiteCertificacionRepository,
          useValue: tramiteCertificacionRepository,
        },
        { provide: TramitePasoRepository, useValue: tramitePasoRepository },
        { provide: MapperService, useValue: mapperService },
        { provide: ConexionService, useValue: conexionesService },
        { provide: TramiteMotorService1, useValue: tramiteMotorService1 },
      ],
    }).compile()

    service = module.get<TramiteSupervisoService>(TramiteSupervisoService)
  })

  it('debe obtener un tramite paso correctamente', async () => {
    tramitePasoRepository.obtenerPasoPorId.mockResolvedValue({ id: 'pasoId' })
    const result = await service.obtenerTramitePaso('pasoId')
    expect(result).toEqual({ id: 'pasoId' })
  })

  it('debe lanzar PreconditionFailedException si no encuentra el tramite paso', async () => {
    tramitePasoRepository.obtenerPasoPorId.mockResolvedValue(null)
    await expect(service.obtenerTramitePaso('pasoId')).rejects.toThrow(
      PreconditionFailedException
    )
  })

  it('debe obtener la información de error de entrada/salida de un paso', async () => {
    const pasoMock = {
      id: 'pasoId',
      estadoBandeja: 'ESTADO',
      nodo: {
        id: 'nodoId',
        nombre: 'Nodo',
        tipo: 'TIPO',
        configuracion: { test: true },
      },
    }
    const nodosSiguientes = [{ id: 'nodo2' }]
    const infoTramitePaso = {
      entrada: 'entrada',
      respuesta: 'respuesta',
      estructuraSalida: { estructura: 'estructura', json: 'json' },
      configuracion: { recurso: 'config' },
    }
    tramitePasoRepository.obtenerPasoPorId.mockResolvedValue(pasoMock)
    conexionesService.obtenerNodosDestino.mockResolvedValue(nodosSiguientes)
    mapperService.obtenerInformacionErrorTramitePaso.mockResolvedValue(
      infoTramitePaso
    )

    const result = await service.obtenerInfoPasoErrorEntradaSalida('pasoId')
    expect(result.idTramitePaso).toBe('pasoId')
    expect(result.info.entrada).toBe('entrada')
    expect(result.info.nodosSiguientes).toEqual(nodosSiguientes)
    expect(result.configuracion?.configuracionNodo).toEqual({ test: true })
  })

  it('debe obtener la información de un trámite certificación correctamente', async () => {
    tramiteCertificacionRepository.buscarPorId.mockResolvedValue({
      id: 'certId',
    })
    const result = await service.obtenerInfoTramiteCertificacion('certId')
    expect(result).toEqual({ id: 'certId' })
  })

  it('debe lanzar NotFoundException si no encuentra el trámite certificación', async () => {
    tramiteCertificacionRepository.buscarPorId.mockResolvedValue(null)
    await expect(
      service.obtenerInfoTramiteCertificacion('certId')
    ).rejects.toThrow(NotFoundException)
  })

  it('debe derivar trámite a nodo siguiente correctamente', async () => {
    const session = { usuario: 'user' }
    const datos = { idTramitePasoActual: 'pasoId', idNodoDestino: 'nodoId' }
    service.obtenerInfoTramiteCertificacion = jest
      .fn()
      .mockResolvedValue('cert')
    tramiteMotorService1.DerivarPaso.mockResolvedValue('resultado')
    const result = await service.derivarTramiteANodoSiguiente(
      session as any,
      'certId',
      datos as any
    )
    expect(result).toBe('resultado')
    expect(tramiteMotorService1.DerivarPaso).toHaveBeenCalledWith(
      'pasoId',
      'nodoId',
      'cert',
      session
    )
  })

  it('debe forzar trámite paso correctamente si no hay errores', async () => {
    const session = { usuario: 'user' }
    const body = { body: { test: true } }
    const tramitePaso = {
      id: 'pasoId',
      nodo: { id: 'nodoId' },
      estadoBandeja: 'ESTADO',
    }
    const tramiteCertificacion = { id: 'certId' }
    const estructura = { estructuraSalida: { estructura: {}, json: {} } }
    service.obtenerTramitePaso = jest.fn().mockResolvedValue(tramitePaso)
    service.obtenerInfoTramiteCertificacion = jest
      .fn()
      .mockResolvedValue(tramiteCertificacion)
    mapperService.obtenerInformacionErrorTramitePaso.mockResolvedValue(
      estructura
    )
    // Simula que no hay errores de validación
    jest.spyOn(EstructuraYJSON, 'validarBodyConStructura').mockReturnValue([])
    tramiteMotorService1.forzarPaso.mockResolvedValue('forzado')
    const result = await service.forzarTramitePaso(
      session as any,
      'pasoId',
      'certId',
      body as any
    )
    expect(result).toBe('forzado')
  })

  it('debe lanzar PreconditionFailedException si hay errores en el formato de respuesta', async () => {
    const session = { usuario: 'user' }
    const body = { body: { test: true } }
    const tramitePaso = {
      id: 'pasoId',
      nodo: { id: 'nodoId' },
      estadoBandeja: 'ESTADO',
    }
    const tramiteCertificacion = { id: 'certId' }
    const estructura = { estructuraSalida: { estructura: {}, json: {} } }
    service.obtenerTramitePaso = jest.fn().mockResolvedValue(tramitePaso)
    service.obtenerInfoTramiteCertificacion = jest
      .fn()
      .mockResolvedValue(tramiteCertificacion)
    mapperService.obtenerInformacionErrorTramitePaso.mockResolvedValue(
      estructura
    )
    jest
      .spyOn(EstructuraYJSON, 'validarBodyConStructura')
      .mockReturnValue(['error1'])
      .mockReturnValue(['error1'])
    await expect(
      service.forzarTramitePaso(session as any, 'pasoId', 'certId', body as any)
    ).rejects.toThrow(PreconditionFailedException)
  })
})
