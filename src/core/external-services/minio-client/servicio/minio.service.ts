import { MinioService } from 'nestjs-minio-client'
import { Injectable } from '@nestjs/common'
import { Readable } from 'stream'

import { ExternalServiceException } from '../../../../common/exceptions'
import { AppMineType, Ruta } from '../files/app-mine-type'
import { BufferedFile } from '../interfaces/file.model'
import { BaseService } from '@/common/base'

@Injectable()
export class MinIOService extends BaseService {
  private readonly allowedFileTypes = new Set([
    'application/pdf',
    'application/json',
    'text/plain',
  ])
  constructor(private readonly minio: MinioService) {
    super()
  }

  public get client() {
    return this.minio.client
  }

  esValidoMimeType(mimetype: AppMineType) {
    return this.allowedFileTypes.has(mimetype)
  }

  async guardar(archivoBuffer: BufferedFile, bucket: string, ruta: Ruta = '/') {
    this.logger.info('<-------------guardar Archivo MinIO------------->')
    const metaData = { 'Content-Type': archivoBuffer.mimetype }
    const filename = ruta + archivoBuffer.originalname

    try {
      return await this.client.putObject(
        bucket,
        filename,
        archivoBuffer.buffer,
        archivoBuffer.size,
        metaData
      )
    } catch (error) {
      throw new ExternalServiceException('MinIO', error, error.message)
    }
  }

  obtenerArchivo(bucket: string, nombre: string, ruta: Ruta = '/') {
    this.logger.info('<-------------obtener Archivo MinIO------------->')
    return new Promise<Buffer>((resolve, reject) => {
      const buffer: any = []
      this.client.getObject(
        bucket,
        ruta + nombre,
        (err, dataStream: Readable) => {
          if (err) {
            reject(
              new ExternalServiceException(
                'buket',
                err,
                `${bucket}, archivo: ${nombre} no encontrado`
              )
            )
          } else {
            dataStream.on('data', (chunk) => {
              buffer.push(chunk)
            })
            dataStream.on('end', () => {
              resolve(Buffer.concat(buffer))
            })
          }
        }
      )
    })
  }

  async eliminar(bucket: string, nombre: string, ruta: Ruta = '/') {
    this.logger.info('<-------------eliminar MinIO------------->')
    const nombreArchivo = ruta + nombre
    return await this.client.removeObject(bucket, nombreArchivo)
  }

  async eliminarArchivos(bucket: string, nombres: string[]) {
    this.logger.info('<-------------existe Archivos MinIO------------->')
    return await this.client.removeObjects(bucket, nombres)
  }

  async existeArchivo(
    bucket: string,
    nombre: string,
    ruta: Ruta = '/'
  ): Promise<boolean> {
    this.logger.info('<-------------existe Archivo MinIO------------->')
    const nombreArchivo = ruta + nombre
    try {
      await this.client.statObject(bucket, nombreArchivo)
      return true
    } catch (error) {
      return false
    }
  }
}
