import { ConfigService } from '@nestjs/config'
import { Module } from '@nestjs/common'

import { BucketService } from './servicio/bucket.service'
import { MinioModule } from 'nestjs-minio-client'
import { MinIOService } from './servicio/minio.service'
import { VaultModule } from '../vault/vault.module'
import { FileMinIOService } from './servicio/minio-file.service'

@Module({
  imports: [
    MinioModule.register({
      endPoint: `${process.env.MINIO_ENDPOINT}`,
      port: Number(process.env.MINIO_PORT),
      useSSL: false,
      accessKey: `${process.env.MINIO_ACCESSKEY}`,
      secretKey: `${process.env.MINIO_SECRETKEY}`,
    }),
    VaultModule,
  ],
  providers: [MinIOService, BucketService, ConfigService, FileMinIOService],
  exports: [MinIOService, FileMinIOService],
})
export class MinIOClient {}
