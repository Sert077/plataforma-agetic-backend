import { Injectable, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { MinioService } from 'nestjs-minio-client'
import { BaseService } from '../../../../common/base'
import { ExternalServiceException } from '../../../../common/exceptions'

@Injectable()
export class BucketService extends BaseService implements OnModuleInit {
  private buckets: string[] = []
  constructor(
    private readonly minio: MinioService,
    private readonly configService: ConfigService
  ) {
    super()
  }
  async onModuleInit() {
    this.buckets = [
      this.configService.get('BUCKET_WORKFLOW') || '',
      this.configService.get('BUCKET_TEMPLATES') || '',
      this.configService.get('BUCKET_FILES') || '',
    ]
    for (const bucket of this.buckets) {
      const nombreBucket = bucket.toLocaleLowerCase()
      if (!(await this.existeBucket(nombreBucket))) {
        this.minio.client.makeBucket(nombreBucket, (err) => {
          if (err) {
            throw new ExternalServiceException('MinIO', err)
          }
        })
      }
    }
  }

  listar() {
    return this.minio.client.listBuckets()
  }

  existeBucket(nombre: string) {
    return this.minio.client.bucketExists(nombre)
  }
}
