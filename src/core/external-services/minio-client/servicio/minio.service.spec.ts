import { Test, TestingModule } from '@nestjs/testing'
import { MinioService } from 'nestjs-minio-client'
import { MinIOService } from './minio.service'
import { BufferedFile } from '../interfaces/file.model'
import { TextService } from '../../../../common/lib/text.service'
import { ExternalServiceException } from '@/common/exceptions'
import { Readable } from 'stream'

describe('MinIOService', () => {
  let service: MinIOService
  const mockMinIOService = {
    client: {
      putObject: jest.fn(),
      getObject: jest.fn(),
      removeObject: jest.fn(),
      removeObjects: jest.fn(),
      statObject: jest.fn(),
    },
  }
  beforeEach(async () => {
    jest.clearAllMocks()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MinIOService,
        {
          provide: MinioService,
          useValue: mockMinIOService,
        },
      ],
    })
      .overrideProvider(MinioService)
      .useClass(mockMinIOService)
      .compile()

    service = module.get<MinIOService>(MinIOService)
  })

  it('Servicio debe estar definido', () => {
    expect(service).toBeDefined()
  })

  it('Debería devolver verdadero si el archivo MIMETYPE es PDF.', () => {
    const mimetypePDF = 'application/pdf'
    expect(service.esValidoMimeType(mimetypePDF)).toBeTruthy()
  })

  it('Debería devolver verdadero si el archivo MIMETYPE es JSON.', () => {
    const mimetypeJSON = 'application/json'
    expect(service.esValidoMimeType(mimetypeJSON)).toBeTruthy()
  })

  it('Debería devolver falso si el tipo MIMETYPE no es JSON o PDF.', () => {
    const mimetypeHTML = 'text/html'
    const actual = service.esValidoMimeType(mimetypeHTML)
    expect(actual).toBeFalsy()
  })

  describe('guardar', () => {
    const file: BufferedFile = {
      originalname: 'documento.pdf',
      encoding: '7bit',
      mimetype: 'application/pdf',
      buffer: Buffer.from('this is my document'),
      size: 1,
    }

    it('Debería devolver el objeto de archivo después de guardar el archivo en minIO', async () => {
      mockMinIOService.client.putObject.mockResolvedValue('OK')

      jest.spyOn(TextService, 'hashing').mockResolvedValue('afet345098kaf')
      const archivo = await service.guardar(file, 'PLANTILLAS', '/')

      expect(archivo).toBeDefined()
      expect(archivo).toEqual('OK')
    })

    it('Debería lanzar una excepción si ocurre un error en el servicio', async () => {
      const error = new Error('Connection failed')
      mockMinIOService.client.putObject.mockRejectedValue(error)
      await expect(service.guardar(file, 'my-bucket')).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('obtenerArchivo', () => {
    it('Debería devolver el contenido del archivo', async () => {
      const data = Buffer.from('contenido del archivo')
      const readable = new Readable({
        read() {
          this.push(data)
          this.push(null)
        },
      })
      mockMinIOService.client.getObject.mockImplementation(
        (_bucket: string, _nombre: string, callback: any) => {
          callback(null, readable)
        }
      )
      const result = await service.obtenerArchivo('my-bucket', 'file.txt', '')

      expect(result).toBeDefined()
      expect(result).toEqual(data)
    })

    it('Debería lanzar ExternalServiceException si al obtener el archivo falla', async () => {
      const error = new Error('Archivo no encontrado')
      mockMinIOService.client.getObject.mockImplementation(
        (_bucket: string, _nombre: string, callback: any) => {
          callback(error, null)
        }
      )

      await expect(
        service.obtenerArchivo('my-bucket', 'archivo.txt')
      ).rejects.toThrow(ExternalServiceException)
    })
  })

  describe('eliminar', () => {
    it('Debería devolver verdadero si se elimina el archivo', async () => {
      mockMinIOService.client.removeObject.mockResolvedValue('OK')
      const result = await service.eliminar('my-bucket', 'file.txt')

      expect(mockMinIOService.client.removeObject).toHaveBeenCalledWith(
        'my-bucket',
        '/file.txt'
      )
      expect(result).toBeTruthy()
    })
  })

  describe('eliminarArchivos', () => {
    it('Debería devolver verdadero si se elimina el archivo', async () => {
      mockMinIOService.client.removeObjects.mockResolvedValue('OK')
      const result = await service.eliminarArchivos('my-bucket', [
        'file.txt',
        'file2.txt',
      ])

      expect(mockMinIOService.client.removeObjects).toHaveBeenCalledWith(
        'my-bucket',
        ['file.txt', 'file2.txt']
      )
      expect(result).toBeTruthy()
    })
  })

  describe('existeArchivo', () => {
    it('Debería devolver verdadero si el archivo existe', async () => {
      mockMinIOService.client.statObject.mockResolvedValue('OK')
      const result = await service.existeArchivo('my-bucket', 'file.txt')

      expect(mockMinIOService.client.statObject).toHaveBeenCalledWith(
        'my-bucket',
        '/file.txt'
      )
      expect(result).toBeTruthy()
    })

    it('Debería devolver falso si el archivo no existe', async () => {
      mockMinIOService.client.statObject.mockRejectedValue(
        new Error('Archivo no encontrado')
      )

      const result = await service.existeArchivo('my-bucket', 'file1.txt', '/')

      expect(mockMinIOService.client.statObject).toHaveBeenCalledWith(
        'my-bucket',
        '/file1.txt'
      )
      expect(result).toBeFalsy()
    })
  })
})
