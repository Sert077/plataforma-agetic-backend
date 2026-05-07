import { Test, TestingModule } from '@nestjs/testing'
import { TramiteArchivoService } from './tramite-archivo.service'
import { TramiteArchivoRepository } from '../repository/tramite-archivo.repository'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { ConfigService } from '@nestjs/config'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { NotFoundException, PreconditionFailedException } from '@nestjs/common'

jest.mock('@/common/lib/text.service', () => ({
  TextService: { generateUuid: jest.fn(() => 'uuid-mock') },
}))

const mockTramiteArchivoRepository = {
  crear: jest.fn(),
  buscarPorId: jest.fn(),
  actualizar: jest.fn().mockResolvedValue({ affected: 1 }),
  buscarArchivoFormPorIdTramitePaso: jest.fn(),
  obtenerArchivosPorClaveYIdPaso: jest.fn(),
  buscarArchivosRespaldosdeUnTramitePaso: jest.fn(),
  eliminarArchivoLogica: jest.fn(),
  obtenerArchivosCertificadoPorIdPaso: jest.fn(),
  obtenerArchivoPorTipoPorIdPaso: jest.fn(),
  obtenerArchivoPorTipoTramite: jest.fn(),
  buscarArchivoFormDetallePDFPorIdTramitePaso: jest.fn(),
  obtenerArchivoPorHash: jest.fn(),
  obtenerArchivoPorCodigoTransaccion: jest.fn(),
  runTransaction: jest.fn((op) => op()),
  buscarPorIdTramiteCertificacion: jest.fn(),
  obtenerPdfPorId: jest.fn(),
  obtenerTramiteArchivosPorIds: jest.fn(),
  buscarPorCodigo: jest.fn(),
}
Object.setPrototypeOf(
  mockTramiteArchivoRepository,
  TramiteArchivoRepository.prototype
)

const mockEntidadService = {
  obtenerArbolEntidad: jest.fn(),
}

const mockConfigService = {
  get: jest.fn(() => 'tramites'),
}

const mockMinioFileService = {
  guardarArchivoEncriptado: jest.fn(),
  obtenerArchivoEncriptado: jest.fn(),
}

describe('Servicio TramiteArchivoService', () => {
  let service: TramiteArchivoService

  beforeEach(async () => {
    jest.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteArchivoService,
        {
          provide: TramiteArchivoRepository,
          useValue: mockTramiteArchivoRepository,
        },
        { provide: EntidadService, useValue: mockEntidadService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: FileMinIOService, useValue: mockMinioFileService },
      ],
    }).compile()

    service = module.get<TramiteArchivoService>(TramiteArchivoService)
    Object.defineProperty(service, 'tramiteArchivoRepository', {
      value: mockTramiteArchivoRepository,
    })
  })

  it('crear: debería llamar al repositorio y retornar el resultado', async () => {
    mockTramiteArchivoRepository.crear.mockResolvedValueOnce({ id: '1' })
    const dto = { id: '1' }
    const result = await service.crear(dto as any, '0')
    expect(mockTramiteArchivoRepository.crear).toHaveBeenCalledWith(
      dto,
      '0',
      undefined
    )
    expect(result).toEqual({ id: '1' })
  })

  it('obtenerPorId: debería retornar la entidad encontrada', async () => {
    mockTramiteArchivoRepository.buscarPorId.mockResolvedValueOnce({ id: '1' })
    const result = await service.obtenerPorId('1')
    expect(result).toEqual({ id: '1' })
  })

  it('obtenerPorId: debería lanzar excepción si no se encuentra', async () => {
    mockTramiteArchivoRepository.buscarPorId.mockResolvedValueOnce(undefined)
    await expect(service.obtenerPorId('1')).rejects.toThrow(
      PreconditionFailedException
    )
  })

  it('actualizar: debería actualizar y retornar el id', async () => {
    mockTramiteArchivoRepository.buscarPorId.mockResolvedValueOnce({ id: '1' })
    mockTramiteArchivoRepository.actualizar.mockResolvedValueOnce({
      affected: 1,
    })
    const result = await service.actualizar('1', { hash: 'h' } as any, '0')
    expect(result).toEqual({ id: '1' })
  })

  it('guardarFormDetalle: debería actualizar si ya existe el archivo del paso', async () => {
    mockEntidadService.obtenerArbolEntidad.mockResolvedValueOnce({
      idRaiz: 'ent',
    })
    mockTramiteArchivoRepository.buscarArchivoFormPorIdTramitePaso.mockResolvedValueOnce(
      { id: 'arch' }
    )
    mockMinioFileService.guardarArchivoEncriptado.mockResolvedValueOnce({
      hash: 'hash',
    })
    mockTramiteArchivoRepository.buscarPorId.mockResolvedValueOnce({
      id: 'arch',
    })
    await service.guardarFormDetalle(
      {
        idTramiteCertificacion: '1',
        idTramitePaso: '4',
        idEntidad: '10',
        formDetalle: { a: 1 },
      },
      '0'
    )
    expect(mockTramiteArchivoRepository.actualizar).toHaveBeenCalled()
  })

  it('guardarFormDetalle: debería crear si no existe archivo del paso', async () => {
    mockEntidadService.obtenerArbolEntidad.mockResolvedValueOnce({
      idRaiz: 'ent',
    })
    mockTramiteArchivoRepository.buscarArchivoFormPorIdTramitePaso.mockResolvedValueOnce(
      undefined
    )
    mockMinioFileService.guardarArchivoEncriptado.mockResolvedValueOnce({
      hash: 'hash',
    })
    mockTramiteArchivoRepository.crear.mockResolvedValueOnce({
      id: 'uuid-mock',
    })
    await service.guardarFormDetalle(
      {
        idTramiteCertificacion: '1',
        idTramitePaso: '4',
        idEntidad: '10',
        formDetalle: { a: 1 },
        integridadFormDetalle: {
          foo: {
            hash: 'bar',
            componente: 'componente-mock',
            tipo: 'tipo-mock',
            camposDeshabilitados: [],
          },
        },
      },
      '0'
    )
    expect(mockTramiteArchivoRepository.crear).toHaveBeenCalled()
  })

  it('obtenerFormDetallePorIdTramitePaso: debería retornar el JSON parseado', async () => {
    mockTramiteArchivoRepository.buscarArchivoFormPorIdTramitePaso.mockResolvedValueOnce(
      {
        hash: 'h',
        idEntidad: '00',
        id: '1',
        idTramiteCertificacion: '1',
      }
    )
    mockMinioFileService.obtenerArchivoEncriptado.mockResolvedValueOnce(
      '{"foo":1}'
    )
    const result = await service.obtenerFormDetallePorIdTramitePaso('tp')
    expect(result).toEqual({ foo: 1 })
  })

  it('obtenerFormDetallePorIdTramitePaso: debería lanzar error si no existe', async () => {
    mockTramiteArchivoRepository.buscarArchivoFormPorIdTramitePaso.mockResolvedValueOnce(
      undefined
    )
    await expect(
      service.obtenerFormDetallePorIdTramitePaso('tp')
    ).rejects.toThrow(NotFoundException)
  })

  it('obtenerArchivosDetalleDeUnTramitePaso: debería consultar al repositorio', async () => {
    mockTramiteArchivoRepository.buscarArchivoFormPorIdTramitePaso.mockResolvedValueOnce(
      'foo'
    )
    const result = await service.obtenerArchivosDetalleDeUnTramitePaso('tp')
    expect(result).toBe('foo')
  })

  it('obtenerArchivosPorClaveYIdPaso: debería consultar al repositorio', async () => {
    mockTramiteArchivoRepository.obtenerArchivosPorClaveYIdPaso.mockResolvedValueOnce(
      'foo'
    )
    const result = await service.obtenerArchivosPorClaveYIdPaso('tp', 'clave')
    expect(result).toBe('foo')
  })

  it('EliminarArchivosDeRespaldoAnterioresDeUnPaso: debería eliminar cada respaldo', async () => {
    mockTramiteArchivoRepository.buscarArchivosRespaldosdeUnTramitePaso.mockResolvedValueOnce(
      [{ id: 'a1' }, { id: 'a2' }]
    )
    mockTramiteArchivoRepository.eliminarArchivoLogica.mockResolvedValue({})
    await service.EliminarArchivosDeRespaldoAnterioresDeUnPaso('tp', '0')
    expect(
      mockTramiteArchivoRepository.eliminarArchivoLogica
    ).toHaveBeenCalledTimes(2)
  })

  it('obtenerArchivosCertificadoPorIdPaso: debería retornar o lanzar error si no existe', async () => {
    mockTramiteArchivoRepository.obtenerArchivosCertificadoPorIdPaso.mockResolvedValueOnce(
      { id: 'a' }
    )
    const result = await service.obtenerArchivosCertificadoPorIdPaso('tp')
    expect(result).toEqual({ id: 'a' })

    mockTramiteArchivoRepository.obtenerArchivosCertificadoPorIdPaso.mockResolvedValueOnce(
      undefined
    )
    await expect(
      service.obtenerArchivosCertificadoPorIdPaso('tp')
    ).rejects.toThrow(NotFoundException)
  })

  it('obtenerArchivosTipoCertificadoPorIdPaso: debería retornar archivo base64 o null', async () => {
    mockTramiteArchivoRepository.obtenerArchivosCertificadoPorIdPaso.mockResolvedValueOnce(
      undefined
    )
    let result = await service.obtenerArchivosTipoCertificadoPorIdPaso('tp')
    expect(result).toBeNull()

    mockTramiteArchivoRepository.obtenerArchivosCertificadoPorIdPaso.mockResolvedValueOnce(
      {
        hash: 'h',
        idEntidad: '00',
        id: '1',
        idTramiteCertificacion: '1',
        nombre: null,
        estado: 'ok',
        idTramitePaso: '4',
      }
    )
    mockMinioFileService.obtenerArchivoEncriptado.mockResolvedValueOnce(
      'base64'
    )
    result = await service.obtenerArchivosTipoCertificadoPorIdPaso('tp')
    expect(result).toHaveProperty('base64', 'base64')
  })

  it('obtenerArchivoPorTipoPorIdPaso: debería retornar archivo con base64 o undefined', async () => {
    mockTramiteArchivoRepository.obtenerArchivoPorTipoPorIdPaso.mockResolvedValueOnce(
      undefined
    )
    let result = await service.obtenerArchivoPorTipoPorIdPaso('tp', 'tipo')
    expect(result).toBeUndefined()

    mockTramiteArchivoRepository.obtenerArchivoPorTipoPorIdPaso.mockResolvedValueOnce(
      {
        hash: 'h',
        idEntidad: '00',
        id: '1',
        idTramiteCertificacion: '1',
      }
    )
    mockMinioFileService.obtenerArchivoEncriptado.mockResolvedValueOnce(
      'base64'
    )
    result = await service.obtenerArchivoPorTipoPorIdPaso('tp', 'tipo')
    expect(result).toHaveProperty('base64', 'base64')
  })

  it('generarPdfFormularioGuardarMinIO: debería guardar y retornar hash', async () => {
    mockMinioFileService.guardarArchivoEncriptado.mockResolvedValueOnce({
      hash: 'h',
    })
    const result = await service.generarPdfFormularioGuardarMinIO(
      { base64: 'b' },
      'e',
      'tc',
      'ta'
    )
    expect(result).toEqual({ formularioPdf: { base64: 'b', hash: 'h' } })
  })

  it('obtenerArchivosPorTipoPorIdPaso: debería consultar al repositorio', async () => {
    mockTramiteArchivoRepository.obtenerArchivoPorTipoPorIdPaso.mockResolvedValueOnce(
      ['a']
    )
    const result = await service.obtenerArchivosPorTipoPorIdPaso('tp', 'tipo')
    expect(result).toEqual(['a'])
  })

  it('guardarDocumentoFirmado: debería guardar el archivo y retornar hash', async () => {
    mockMinioFileService.guardarArchivoEncriptado.mockResolvedValueOnce({
      hash: 'h',
    })
    const result = await service.guardarDocumentoFirmado('b', 'e', 'tc', 'ta')
    expect(result).toEqual({ hash: 'h' })
  })

  it('obtenerArchivosFormulario: debería retornar lista de archivos base64', async () => {
    mockTramiteArchivoRepository.obtenerArchivoPorTipoTramite.mockResolvedValueOnce(
      [
        {
          hash: 'h',
          idEntidad: '00',
          id: '1',
          nombre: null,
          aprobado: true,
          firmado: false,
        },
      ]
    )
    mockMinioFileService.obtenerArchivoEncriptado.mockResolvedValueOnce(
      'base64'
    )
    const result = await service.obtenerArchivosFormulario('tc')
    expect(result?.[0]).toHaveProperty('base64', 'base64')
  })

  it('obtenerFormDetallePDFPorIdTramitePaso: debería retornar objeto o lanzar error', async () => {
    mockTramiteArchivoRepository.buscarArchivoFormDetallePDFPorIdTramitePaso.mockResolvedValueOnce(
      undefined
    )
    await expect(
      service.obtenerFormDetallePDFPorIdTramitePaso('tp')
    ).rejects.toThrow(NotFoundException)

    mockTramiteArchivoRepository.buscarArchivoFormDetallePDFPorIdTramitePaso.mockResolvedValueOnce(
      { hash: null }
    )
    await expect(
      service.obtenerFormDetallePDFPorIdTramitePaso('tp')
    ).rejects.toThrow(NotFoundException)

    mockTramiteArchivoRepository.buscarArchivoFormDetallePDFPorIdTramitePaso.mockResolvedValueOnce(
      {
        hash: 'h',
        idEntidad: '00',
        id: '1',
        idTramiteCertificacion: '1',
        nombre: null,
        aprobado: true,
        firmado: false,
      }
    )
    mockMinioFileService.obtenerArchivoEncriptado.mockResolvedValueOnce(
      'base64'
    )
    const result = await service.obtenerFormDetallePDFPorIdTramitePaso('tp')
    expect(result).toHaveProperty('base64', 'base64')
  })

  it('obtenerArchivoPorHash: debería consultar al repositorio', async () => {
    mockTramiteArchivoRepository.obtenerArchivoPorHash.mockResolvedValueOnce(
      'foo'
    )
    const result = await service.obtenerArchivoPorHash('h')
    expect(result).toBe('foo')
  })

  it('obtenerArchivoPorCodigoTransaccion: debería retornar el documento o lanzar error', async () => {
    mockTramiteArchivoRepository.obtenerArchivoPorCodigoTransaccion.mockResolvedValueOnce(
      undefined
    )
    await expect(
      service.obtenerArchivoPorCodigoTransaccion('c')
    ).rejects.toThrow(PreconditionFailedException)

    mockTramiteArchivoRepository.obtenerArchivoPorCodigoTransaccion.mockResolvedValueOnce(
      {
        hash: 'h',
        idEntidad: '00',
        id: '1',
        idTramiteCertificacion: '1',
      }
    )
    mockMinioFileService.obtenerArchivoEncriptado.mockResolvedValueOnce(
      'base64'
    )
    const result = await service.obtenerArchivoPorCodigoTransaccion('c')
    expect(result).toEqual({ documento: 'base64' })
  })
})
