import { Test, TestingModule } from '@nestjs/testing'
import { BucketService } from './bucket.service'
import { ConfigService } from '@nestjs/config'
import { MinioService } from 'nestjs-minio-client'
import { ExternalServiceException } from '../../../../common/exceptions'

describe('BucketService', () => {
  let service: BucketService
  let minioMock: any
  let configService: jest.Mocked<ConfigService>

  beforeEach(async () => {
    minioMock = {
      client: {
        makeBucket: jest.fn((name, cb) => cb(null)),
        listBuckets: jest.fn(),
        bucketExists: jest.fn(),
      },
    }

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'BUCKET_WORKFLOW') return 'workflow'
        if (key === 'BUCKET_TEMPLATES') return 'templates'
        if (key === 'BUCKET_FILES') return 'files'
        return ''
      }),
    } as any

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BucketService,
        { provide: MinioService, useValue: minioMock }, // 👈 ahora sí correcto
        { provide: ConfigService, useValue: configService },
      ],
    }).compile()

    service = module.get<BucketService>(BucketService)
  })

  describe('onModuleInit', () => {
    it('debe crear buckets si no existen', async () => {
      minioMock.client.bucketExists.mockResolvedValue(false)
      await service.onModuleInit()

      expect(minioMock.client.makeBucket).toHaveBeenCalledTimes(3)
    })

    it('no debe crear buckets si ya existen', async () => {
      minioMock.client.bucketExists.mockResolvedValue(true)
      await service.onModuleInit()

      expect(minioMock.client.makeBucket).not.toHaveBeenCalled()
    })

    it('debe lanzar ExternalServiceException si makeBucket falla', async () => {
      minioMock.client.bucketExists.mockResolvedValue(false)
      minioMock.client.makeBucket.mockImplementation((name, cb) =>
        cb(new Error('fail'))
      )

      await expect(service.onModuleInit()).rejects.toThrow(
        ExternalServiceException
      )
    })
  })

  describe('listar', () => {
    it('debe retornar lista de buckets', async () => {
      const expected = [{ name: 'bucket1' }]
      minioMock.client.listBuckets.mockResolvedValue(expected)

      const result = await service.listar()
      expect(result).toEqual(expected)
    })
  })

  describe('existeBucket', () => {
    it('debe verificar si existe un bucket', async () => {
      minioMock.client.bucketExists.mockResolvedValue(true)

      const result = await service.existeBucket('workflow')
      expect(result).toBe(true)
    })
  })
})
