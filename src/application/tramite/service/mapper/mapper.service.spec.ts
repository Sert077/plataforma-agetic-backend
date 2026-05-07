import { Test, TestingModule } from '@nestjs/testing'
import { MapperService } from './mapper.service'
import { DataMapperFactory } from './data-mapper.factory'
import { TramitePasoService } from '../tramite-paso.service'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { ParametroService } from '@/application/parametro/service'
import { TramiteCertificacionService } from '../tramite-certificacion.service'

const makeDataMapperMock = (overrides: Partial<Record<string, any>> = {}) => ({
  obtenerCodigosOrigenes: jest.fn(),
  obtenerDatosEntrada: jest.fn(),
  obtenerDatosSalida: jest.fn(),
  obtenerRespuestaError: jest.fn(),
  obtenerEstructuraSalida: jest.fn(),
  obtenerConfiguracionRecurso: jest.fn(),
  ...overrides,
})

const mockDataMapper = makeDataMapperMock()

const mockDataMapperFactory = {
  obtenerDataMapper: jest.fn(() => mockDataMapper),
}

const mockTramitePasoService = {
  listarPorIdTramiteCertificacion: jest.fn(),
  obtenerPasoPorIdCertificacionYIdNodo: jest.fn(),
  obtenerPorId: jest.fn(),
}

const mockUsuarioService = {
  obtenerPorId: jest.fn(),
}

const mockParametroService = {
  obtenerPorCodigo: jest.fn(),
}

const mockTramiteCertificacionService = {
  buscarPorId: jest.fn(),
}

describe('MapperService', () => {
  let service: MapperService

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MapperService,
        { provide: DataMapperFactory, useValue: mockDataMapperFactory },
        { provide: TramitePasoService, useValue: mockTramitePasoService },
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: ParametroService, useValue: mockParametroService },
        {
          provide: TramiteCertificacionService,
          useValue: mockTramiteCertificacionService,
        },
      ],
    }).compile()

    service = module.get<MapperService>(MapperService)
  })

  it('obtenerDatosEntrada should return data from dataMapper', async () => {
    const nodo = { tipo: 'form', id: 'n1' } as any
    const idsSesion = { idUsuarioSolicitante: 'u1' }

    mockDataMapper.obtenerCodigosOrigenes.mockReturnValue(['A'])
    jest
      .spyOn<any, any>(service, 'obtenerDatosSesion')
      .mockResolvedValue({ s: 1 })
    jest
      .spyOn<any, any>(service, 'obtenerDatosGlobales')
      .mockResolvedValue({ g: 2 })
    jest
      .spyOn<any, any>(service, 'obtenerDatosNodosAnteriores')
      .mockResolvedValue({ n: 3 })
    mockDataMapper.obtenerDatosEntrada.mockResolvedValue({ entrada: true })

    const result = await service.obtenerDatosEntrada('tc1', nodo, idsSesion)
    expect(result).toEqual({ entrada: true })
    expect(mockDataMapperFactory.obtenerDataMapper).toHaveBeenCalledWith('form')
    expect(mockDataMapper.obtenerDatosEntrada).toHaveBeenCalled()
  })

  it('obtenerDatosSesion should return session data for solicitante and operador', async () => {
    mockUsuarioService.obtenerPorId.mockResolvedValue({
      persona: {
        tipoDocumento: 'CI',
        nombres: 'Juan',
        primerApellido: 'Perez',
        segundoApellido: 'Lopez',
        fechaNacimiento: '1990-01-01',
        genero: 'M',
        nroDocumento: '123',
        telefono: '789',
      },
      correoElectronico: 'juan@email.com',
    })
    mockParametroService.obtenerPorCodigo.mockResolvedValue({
      nombre: 'Carnet',
    })

    const idsSesion = { idUsuarioSolicitante: 'u1', idUsuarioOperador: 'u2' }
    const result = await (service as any).obtenerDatosSesion(idsSesion)
    expect(mockUsuarioService.obtenerPorId).toHaveBeenCalledTimes(2)
    expect(result).toHaveProperty('SSNDTSOLICITANTE')
    expect(result).toHaveProperty('SSNDTOPERADOR')
  })

  it('obtenerDatosSesionDetalle should return full session detail', async () => {
    mockUsuarioService.obtenerPorId.mockResolvedValue({
      persona: {
        tipoDocumento: 'CI',
        nombres: 'Ana',
        primerApellido: 'Gomez',
        segundoApellido: 'Rojas',
        fechaNacimiento: '1985-05-05',
        genero: 'F',
        nroDocumento: '456',
        telefono: '555',
      },
      correoElectronico: 'ana@email.com',
    })
    mockParametroService.obtenerPorCodigo
      .mockResolvedValueOnce({ nombre: 'Carnet' })
      .mockResolvedValueOnce({ nombre: 'Femenino' })

    const result = await (service as any).obtenerDatosSesionDetalle(
      'u3',
      'SSNDTSOLICITANTE'
    )
    expect(result).toHaveProperty('SSNDTSOLICITANTE')
    expect(result.SSNDTSOLICITANTE.ssndtTipoDocumento).toBe('CI::Carnet')
    expect(result.SSNDTSOLICITANTE.ssndtGenero).toBe('F::Femenino')
    expect(result.SSNDTSOLICITANTE.ssndtNombreCompleto).toBe('Ana Gomez Rojas')
  })

  it('obtenerDatosGlobales should return global data with cite', async () => {
    mockTramiteCertificacionService.buscarPorId.mockResolvedValue({
      tramite: { nombre: 'TramiteTest', entidad: { nombre: 'EntidadTest' } },
    })
    mockTramitePasoService.obtenerPasoPorIdCertificacionYIdNodo.mockResolvedValue(
      { cite: 'CITE-123' }
    )

    const nodo = { tipo: 'form', id: 'nodo-1' } as any
    const result = await (service as any).obtenerDatosGlobales('tc-1', nodo)
    expect(result).toHaveProperty('GLBLDTVARIABLES')
    expect(result.GLBLDTVARIABLES.nombreTramite).toBe('TramiteTest')
  })

  it('obtenerDatosNodosAnteriores should return previous node data filtered', async () => {
    mockTramitePasoService.listarPorIdTramiteCertificacion.mockResolvedValue([
      { id: 'p1', nodo: { tipo: 'form', codigo: 'A1' } },
      { id: 'p2', nodo: { tipo: 'ppe', codigo: 'B2' } },
      { id: 'p3', nodo: { tipo: 'certificado', codigo: 'C3' } },
    ])

    const mockDataMapperSalida = makeDataMapperMock({
      obtenerDatosSalida: jest.fn().mockResolvedValue({ datos: 'salida' }),
    })
    mockDataMapperFactory.obtenerDataMapper.mockReturnValue(
      mockDataMapperSalida as any
    )

    const result = await (service as any).obtenerDatosNodosAnteriores('tc-1', [
      'A1',
      'B2',
      'C3',
    ])

    expect(result).toHaveProperty('A1')
    expect(result).not.toHaveProperty('B2')
    expect(result).not.toHaveProperty('C3')
    expect(mockDataMapperSalida.obtenerDatosSalida).toHaveBeenCalledWith(
      'p1',
      undefined
    )
  })

  it('obtenerDatosSalida should delegate to dataMapper', async () => {
    const nodo = { tipo: 'ppe' } as any
    mockDataMapper.obtenerDatosSalida.mockResolvedValue({ datos: 'salida' })
    mockDataMapperFactory.obtenerDataMapper.mockReturnValue(mockDataMapper)

    const result = await service.obtenerDatosSalida('paso-1', nodo)
    expect(mockDataMapperFactory.obtenerDataMapper).toHaveBeenCalledWith('ppe')
    expect(mockDataMapper.obtenerDatosSalida).toHaveBeenCalledWith(
      'paso-1',
      undefined
    )
    expect(result).toEqual({ datos: 'salida' })
  })

  it('obtenerInformacionErrorTramitePaso should return expected structure', async () => {
    const nodo = { tipo: 'ppe' } as any
    mockDataMapper.obtenerRespuestaError.mockResolvedValue({
      entrada: { foo: 1 },
      salida: { bar: 2 },
    })
    mockTramitePasoService.obtenerPorId.mockResolvedValue({ id: 'paso-err' })
    mockDataMapper.obtenerEstructuraSalida.mockResolvedValue({
      estructura: true,
    })
    mockDataMapper.obtenerConfiguracionRecurso.mockResolvedValue({
      config: true,
    })
    mockDataMapperFactory.obtenerDataMapper.mockReturnValue(mockDataMapper)

    const result = await service.obtenerInformacionErrorTramitePaso(
      nodo,
      'paso-err'
    )

    expect(mockDataMapper.obtenerRespuestaError).toHaveBeenCalledWith(
      'paso-err',
      undefined
    )
    expect(mockTramitePasoService.obtenerPorId).toHaveBeenCalledWith(
      'paso-err',
      undefined
    )
    expect(mockDataMapper.obtenerEstructuraSalida).toHaveBeenCalled()
    expect(mockDataMapper.obtenerConfiguracionRecurso).toHaveBeenCalled()
    expect(result).toEqual({
      entrada: { foo: 1 },
      respuesta: { bar: 2 },
      estructuraSalida: { estructura: true },
      configuracion: { config: true },
    })
  })
})
