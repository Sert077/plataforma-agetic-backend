import { Test, TestingModule } from '@nestjs/testing'
import { MinIOService } from './minio.service'
import { VaultService } from '../../vault/vault.service'
import { TextService } from '@/common/lib/text.service'
import { UnprocessableEntityException } from '@nestjs/common'
import { FileMinIOService } from './minio-file.service'

describe('FileMinIOService', () => {
  let service: FileMinIOService
  let minioService: jest.Mocked<MinIOService>
  let vaultService: jest.Mocked<VaultService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FileMinIOService,
        {
          provide: MinIOService, // 👈 mismo casing que en el servicio
          useValue: {
            guardar: jest.fn(),
            obtenerArchivo: jest.fn(),
            eliminar: jest.fn(),
            existeArchivo: jest.fn(),
          },
        },
        {
          provide: VaultService,
          useValue: {
            encriptarConLlaveEntidad: jest.fn(),
            desencriptarConLlaveEntidad: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<FileMinIOService>(FileMinIOService)
    minioService = module.get(MinIOService)
    vaultService = module.get(VaultService)

    jest.spyOn(TextService, 'hashing').mockResolvedValue('hashedName')
    jest.spyOn(TextService, 'hmac').mockResolvedValue('hmacHash')
    jest.spyOn(TextService, 'timingSafeEqual').mockReturnValue(true)
    jest.spyOn(TextService, 'base64ToString').mockImplementation((str) => str)
  })

  describe('guardarArchivo', () => {
    it('debe guardar archivo en minio con hash del nombre', async () => {
      const file = {
        encoding: 'utf8',
        mimetype: 'text/plain',
        originalname: 'file.txt',
        buffer: Buffer.from('contenido'),
        size: 10,
      }
      await service.guardarArchivo('bucket', file as any, 'file.txt', '/')

      expect(minioService.guardar).toHaveBeenCalled()
    })
  })

  describe('obtenerArchivo', () => {
    it('debe obtener archivo de minio', async () => {
      minioService.obtenerArchivo.mockResolvedValue(Buffer.from('contenido'))
      const result = await service.obtenerArchivo('bucket', 'file.txt', '')
      expect(result.toString()).toBe('contenido')
    })
  })

  describe('eliminarArchivo', () => {
    it('debe eliminar archivo de minio', async () => {
      minioService.eliminar.mockResolvedValue(true as any)
      const result = await service.eliminarArchivo('bucket', 'file.txt', '')
      expect(result).toBe(true)
    })
  })

  describe('guardarDocumentoCodificado', () => {
    it('debe guardar documento codificado', async () => {
      const file = 'contenido'
      const result = await service.guardarDocumentoCodificado(
        'bucket',
        file,
        'secret',
        '/'
      )
      expect(minioService.guardar).toHaveBeenCalled()
      expect(result).toBe('hmacHash')
    })

    it('debe eliminar documento antiguo si hashAntiguo no coincide', async () => {
      jest.spyOn(TextService, 'timingSafeEqual').mockReturnValue(false)
      jest.spyOn(service, 'eliminarDocumentoCodificado').mockResolvedValue()

      await service.guardarDocumentoCodificado(
        'bucket',
        'contenido',
        'secret',
        '/',
        'oldHash'
      )

      expect(service.eliminarDocumentoCodificado).toHaveBeenCalled()
    })
  })

  describe('obtenerDocumentoDecodificado', () => {
    it('debe obtener documento decodificado', async () => {
      minioService.obtenerArchivo.mockResolvedValue(Buffer.from('contenido'))
      const result = await service.obtenerDocumentoDecodificado(
        'bucket',
        'hmacHash',
        'secret',
        ''
      )
      expect(result).toBe('contenido')
    })

    it('debe lanzar excepción si el archivo fue modificado', async () => {
      jest.spyOn(TextService, 'timingSafeEqual').mockReturnValue(false)
      minioService.obtenerArchivo.mockResolvedValue(Buffer.from('contenido'))

      await expect(
        service.obtenerDocumentoDecodificado('bucket', 'hash', 'secret', '/')
      ).rejects.toThrow(UnprocessableEntityException)
    })
  })

  describe('guardarArchivoEncriptado', () => {
    it('debe guardar archivo encriptado', async () => {
      minioService.existeArchivo.mockResolvedValue(false as any)
      vaultService.encriptarConLlaveEntidad.mockResolvedValue('encryptedData')

      const result = await service.guardarArchivoEncriptado(
        'bucket',
        'contenido',
        'llave',
        'file.txt',
        ''
      )

      expect(minioService.guardar).toHaveBeenCalled()
      expect(result.estado).toBe(true)
    })

    it('debe eliminar archivo encriptado anterior', async () => {
      minioService.existeArchivo.mockResolvedValue(false as any)
      vaultService.encriptarConLlaveEntidad.mockResolvedValue('encryptedData')

      const result = await service.guardarArchivoEncriptado(
        'bucket',
        'contenido',
        'llave',
        'file.txt',
        '/',
        'hmacHashAntiguo'
      )

      expect(minioService.guardar).toHaveBeenCalled()
      expect(result.estado).toBe(true)
    })

    it('debe devolver estado false si el archivo ya existe', async () => {
      minioService.existeArchivo.mockResolvedValue(true as any)

      const result = await service.guardarArchivoEncriptado(
        'bucket',
        'contenido',
        'llave',
        'file.txt',
        '/'
      )

      expect(result.estado).toBe(false)
    })
  })

  describe('obtenerArchivoEncriptado', () => {
    it('debe obtener y desencriptar archivo', async () => {
      minioService.obtenerArchivo.mockResolvedValue(Buffer.from('encrypted'))
      vaultService.desencriptarConLlaveEntidad.mockResolvedValue('decrypted')

      const result = await service.obtenerArchivoEncriptado(
        'bucket',
        'hash',
        'llave',
        'file.txt',
        ''
      )

      expect(result).toBe('decrypted')
    })
  })

  describe('eliminarArchivoEncriptado', () => {
    it('debe eliminar archivo si hashAntiguo != hashNuevo', async () => {
      await service.eliminarArchivoEncriptado(
        'bucket',
        'hashedName',
        'old',
        'new',
        ''
      )
      expect(minioService.eliminar).toHaveBeenCalled()
    })

    it('no debe eliminar si hashAntiguo == hashNuevo', async () => {
      await service.eliminarArchivoEncriptado(
        'bucket',
        'hashedName',
        'same',
        'same',
        '/'
      )
      expect(minioService.eliminar).not.toHaveBeenCalled()
    })
  })

  describe('eliminarDocumentoCodificado', () => {
    it('debe eliminar documento codificado', async () => {
      await service.eliminarDocumentoCodificado('bucket', 'nombre', '')
      expect(minioService.eliminar).toHaveBeenCalledWith(
        'bucket',
        'nombre',
        '/'
      )
    })
  })

  describe('eliminarArchivoEncrypt', () => {
    it('debe eliminar archivo encryptado', async () => {
      jest
        .spyOn(TextService, 'hashing')
        .mockResolvedValueOnce('hashName')
        .mockResolvedValueOnce('hashFile')
      vaultService.desencriptarConLlaveEntidad.mockResolvedValue('decrypted')

      await service.eliminarArchivoEncrypt(
        'bucket',
        'hashArchivo',
        'llave',
        'file.txt',
        ''
      )

      expect(minioService.eliminar).toHaveBeenCalled()
    })
  })
})
