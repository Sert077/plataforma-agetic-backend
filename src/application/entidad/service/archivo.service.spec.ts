import { Test, TestingModule } from '@nestjs/testing'
import { ArchivoRepository } from '../repository'
import { ConfigService } from '@nestjs/config'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { NotFoundException } from '@nestjs/common'
import { ArchivoEstado } from '../constants'
import { ArchivoService } from './archivo.service'

jest.mock('@/common/decorators/transaccion.decorator', () => ({
  TransaccionOpcional: () => () => {}, // decorador vacío
}))

describe('ArchivoService', () => {
  let service: ArchivoService
  let archivoRepository: any
  let configService: any
  let minioFileService: any

  beforeEach(async () => {
    archivoRepository = {
      listar: jest.fn(),
      buscarPorId: jest.fn(),
      crear: jest.fn(),
      actualizar: jest.fn(),
      obtenerLogoYMarcaPorEntidad: jest.fn(),
      obtenerLogoPorEntidad: jest.fn(),
      obtenerMarcaAguaPorEntidad: jest.fn(),
    }
    configService = { get: jest.fn().mockReturnValue('archivos') }
    minioFileService = {
      guardarArchivo: jest.fn(),
      eliminarArchivo: jest.fn(),
      obtenerArchivo: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArchivoService,
        { provide: ArchivoRepository, useValue: archivoRepository },
        { provide: ConfigService, useValue: configService },
        { provide: FileMinIOService, useValue: minioFileService },
      ],
    }).compile()

    service = module.get<ArchivoService>(ArchivoService)
  })

  it('debe listar archivos correctamente', async () => {
    archivoRepository.listar.mockResolvedValue(['archivo1'])
    const result = await service.listar('ent1')
    expect(result).toEqual(['archivo1'])
    expect(archivoRepository.listar).toHaveBeenCalledWith('ent1', undefined)
  })

  it('debe obtener archivo por id correctamente', async () => {
    archivoRepository.buscarPorId.mockResolvedValue({ id: 'arch1' })
    const result = await service.obtenerPorId('arch1')
    expect(result).toEqual({ id: 'arch1' })
  })

  it('debe lanzar NotFoundException si no encuentra archivo por id', async () => {
    archivoRepository.buscarPorId.mockResolvedValue(null)
    await expect(service.obtenerPorId('arch1')).rejects.toThrow(
      NotFoundException
    )
  })

  it('debe guardar archivo correctamente', async () => {
    archivoRepository.crear.mockResolvedValue({ id: 'arch1' })
    minioFileService.guardarArchivo.mockResolvedValue(true)
    const file = { originalname: 'file.txt', mimetype: 'text/plain' }
    const result = await service.guardar('ent1', 'tipo', file as any, 'user')
    expect(result).toEqual({ id: 'arch1' })
    expect(minioFileService.guardarArchivo).toHaveBeenCalled()
  })

  it('debe modificar archivo correctamente', async () => {
    service.obtenerPorId = jest.fn().mockResolvedValue({
      id: 'arch1',
      nombre: 'file.txt',
      mimetype: 'text/plain',
    })
    archivoRepository.actualizar.mockResolvedValue({
      id: 'arch1',
      nombre: 'file2.txt',
      mimetype: 'text/plain',
    })
    minioFileService.eliminarArchivo.mockResolvedValue(true)
    minioFileService.guardarArchivo.mockResolvedValue(true)
    const file = { originalname: 'file2.txt', mimetype: 'text/plain' }
    const result = await service.modificar(
      { idArchivo: 'arch1', idEntidad: 'ent1', file } as any,
      'user'
    )
    expect(result).toEqual({
      id: 'arch1',
      nombre: 'file2.txt',
      mimetype: 'text/plain',
    })
    expect(minioFileService.eliminarArchivo).toHaveBeenCalled()
    expect(minioFileService.guardarArchivo).toHaveBeenCalled()
  })

  it('debe obtener archivo con contenido base64', async () => {
    service.obtenerPorId = jest.fn().mockResolvedValue({
      id: 'arch1',
      nombre: 'file.txt',
      mimetype: 'text/plain',
    })
    minioFileService.obtenerArchivo.mockResolvedValue(Buffer.from('contenido'))
    const result = await service.obtener('arch1', 'ent1')
    expect(result.id).toBe('arch1')
    expect(result.base64).toBe(Buffer.from('contenido').toString('base64'))
  })

  it('debe clonar archivo correctamente', async () => {
    service.obtenerPorId = jest.fn().mockResolvedValue({
      id: 'arch1',
      nombre: 'file.txt',
      tipo: 'tipo',
      temporal: false,
      mimetype: 'text/plain',
    })
    minioFileService.obtenerArchivo.mockResolvedValue(Buffer.from('contenido'))
    archivoRepository.crear.mockResolvedValue({
      id: 'arch2',
      nombre: 'file.txt',
    })
    minioFileService.guardarArchivo.mockResolvedValue(true)
    const result = await service.clonar('arch1', 'ent1', 'user')
    expect(result).toEqual({ id: 'arch2', nombre: 'file.txt' })
    expect(minioFileService.guardarArchivo).toHaveBeenCalled()
  })

  it('debe eliminar archivo correctamente', async () => {
    service.obtenerPorId = jest.fn().mockResolvedValue({ id: 'arch1' })
    archivoRepository.actualizar.mockResolvedValue(true)
    minioFileService.eliminarArchivo.mockResolvedValue(true)
    const result = await service.eliminar('arch1', 'ent1', 'user')
    expect(result).toBe(true)
    expect(archivoRepository.actualizar).toHaveBeenCalledWith(
      'arch1',
      { estado: ArchivoEstado.BORRADO },
      'user',
      undefined
    )
    expect(minioFileService.eliminarArchivo).toHaveBeenCalled()
  })

  it('debe obtener logo y marca por entidad', async () => {
    archivoRepository.obtenerLogoYMarcaPorEntidad.mockResolvedValue({
      logo: 'logo.png',
      marca: 'marca.png',
    })
    const result = await service.obtenerLogoYMarcaPorEntidad('ent1')
    expect(result).toEqual({ logo: 'logo.png', marca: 'marca.png' })
  })

  it('debe obtener logo por entidad correctamente', async () => {
    archivoRepository.obtenerLogoPorEntidad.mockResolvedValue({ id: 'logo1' })
    const result = await service.obtenerLogoPorEntidad('ent1')
    expect(result).toEqual({ id: 'logo1' })
  })

  it('debe lanzar NotFoundException si no encuentra logo por entidad', async () => {
    archivoRepository.obtenerLogoPorEntidad.mockResolvedValue(null)
    await expect(service.obtenerLogoPorEntidad('ent1')).rejects.toThrow(
      NotFoundException
    )
  })

  it('debe obtener marca de agua por entidad correctamente', async () => {
    archivoRepository.obtenerMarcaAguaPorEntidad.mockResolvedValue({
      id: 'marca1',
    })
    const result = await service.obtenerMarcaAguaPorEntidad('ent1')
    expect(result).toEqual({ id: 'marca1' })
  })

  it('debe lanzar NotFoundException si no encuentra marca de agua por entidad', async () => {
    archivoRepository.obtenerMarcaAguaPorEntidad.mockResolvedValue(null)
    await expect(service.obtenerMarcaAguaPorEntidad('ent1')).rejects.toThrow(
      NotFoundException
    )
  })
})
