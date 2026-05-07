import { BaseService } from '@/common/base'
import { Injectable, UnprocessableEntityException } from '@nestjs/common'
import { BufferedFile } from '../interfaces/file.model'
import { MinIOService } from './minio.service'
import { VaultService } from '../../vault/vault.service'
import { TextService } from '@/common/lib/text.service'

@Injectable()
export class FileMinIOService extends BaseService {
  constructor(
    private readonly minioService: MinIOService,
    private readonly vaultService: VaultService
  ) {
    super()
  }

  // GUARDAR IMAGEN LOGO MARCA
  async guardarArchivo(
    bucket: string,
    file: BufferedFile,
    name: string,
    ruta: string
  ) {
    this.logger.info('-------GUARDAR ARCHIVO-------')
    const hashName = await TextService.hashing(name)

    const bufferedFile: BufferedFile = {
      encoding: file.encoding,
      mimetype: file.mimetype,
      originalname: `${hashName}`,
      buffer: Buffer.from(file.buffer),
      size: file.size,
    }

    await this.minioService.guardar(bufferedFile, bucket, ruta)
    return bufferedFile
  }

  // OBTENER ARCHIVO IMAGEN LOGO MARCA
  async obtenerArchivo(bucket: string, name: string, ruta?: string) {
    this.logger.info('-------OBTENER ARCHIVO-------')
    const hashName = await TextService.hashing(name)
    const archivoMinIO = await this.minioService.obtenerArchivo(
      bucket,
      `${hashName}`,
      ruta || `/`
    )

    return archivoMinIO
  }

  // ELIMINAR ARCHIVO IMAGEN LOGO MARCA
  async eliminarArchivo(bucket: string, name: string, ruta?: string) {
    this.logger.info('-------ELIMINAR ARCHIVO-------')
    const hashName = await TextService.hashing(name)
    const eliminado = await this.minioService.eliminar(
      bucket,
      hashName,
      ruta || '/'
    )

    return eliminado
  }

  /**
   * Guarda un documento en minIO codificado en base64
   * @param bucket nombre del bucket
   * @param file documento que se codificará y guardará
   * @param name nombre del archivo
   * @param ruta ruta del archivo
   * @param hashAntiguo hash del archivo antiguo
   * @returns
   */
  async guardarDocumentoCodificado(
    bucket: string,
    file: string,
    secret: string,
    ruta: string,
    hashAntiguo?: string
  ) {
    this.logger.info('-------GUARDAR DOCUMENTO-------')
    const hmacHash = await TextService.hmac(file, secret)

    // Eliminar anterior archivo en caso de actualización
    if (hashAntiguo && !TextService.timingSafeEqual(hmacHash, hashAntiguo)) {
      await this.eliminarDocumentoCodificado(bucket, hashAntiguo, ruta)
    }

    // Se codifica a base64
    const codificado = Buffer.from(file).toString('base64')

    const bufferedFile: BufferedFile = {
      encoding: 'UTF-8',
      mimetype: 'text/plain',
      originalname: `${hmacHash}`,
      buffer: Buffer.from(codificado),
      size: Buffer.byteLength(codificado, 'utf8'),
    }

    await this.minioService.guardar(bufferedFile, bucket, ruta)
    return hmacHash
  }

  /**
   * Obtiene un documento de minIo decodificado
   * @param bucket nombre del bucket
   * @param hash hash del archivo
   * @param name nombre del archivo
   * @param ruta ruta del archivo
   * @returns
   */
  async obtenerDocumentoDecodificado(
    bucket: string,
    hash: string,
    secret: string,
    ruta?: string
  ) {
    this.logger.info('-------OBTENER DOCUMENTO DECODIFICADO-------')

    const archivoMinIO = await this.minioService.obtenerArchivo(
      bucket,
      hash,
      ruta || `/`
    )

    const archivoDecodificado = TextService.base64ToString(
      archivoMinIO.toString('utf8')
    )

    // Se verifica que el archivo no haya sido modificado
    const hmacHash = await TextService.hmac(archivoDecodificado, secret)
    if (!TextService.timingSafeEqual(hmacHash, hash))
      throw new UnprocessableEntityException('El archivo ha sido modificado')

    return archivoDecodificado
  }

  // GUARDAR ARCHIVO ENCRYPTADO
  async guardarArchivoEncriptado(
    bucket: string,
    file: string, // base64 o jsonString
    llaveEncriptacion: string,
    name: string,
    ruta: string,
    encriptadoArchivo?: string // solo cuando se actualiza
  ) {
    this.logger.info('-------GUARDAR ARCHIVO ENCRYPTADO-------')
    const hashName = await TextService.hashing(name)
    const hashFile = await TextService.hashing(file)

    // SI EL ENCRIPTADO NO ES IGUAL ELIMINAR EL ARCHIVO
    if (encriptadoArchivo)
      await this.eliminarArchivoEncriptado(
        bucket,
        hashName,
        encriptadoArchivo,
        hashFile,
        ruta
      )

    const existeArchivo = await this.minioService.existeArchivo(
      bucket,
      `${hashFile}${hashName}`,
      ruta || '/'
    )

    if (existeArchivo)
      return {
        estado: false,
        mensaje: 'El archivo ya existe!',
        hash: hashFile,
      }

    const fileEncriptado = await this.vaultService.encriptarConLlaveEntidad({
      idEntidad: llaveEncriptacion,
      data: file,
    })

    // Creacion de bufferFile
    const bufferedFile: BufferedFile = {
      originalname: `${hashFile}${hashName}`,
      encoding: 'UTF-8',
      mimetype: 'text/plain',
      buffer: Buffer.from(fileEncriptado),
      size: Buffer.byteLength(fileEncriptado, 'utf8'),
    }

    await this.minioService.guardar(bufferedFile, bucket, ruta || '/')

    return {
      estado: true,
      hash: hashFile,
    }
  }

  // OBTENER ARCHIVO ENCRYPTADO
  async obtenerArchivoEncriptado(
    bucket: string,
    hash: string,
    llaveEncriptacion: string,
    name: string,
    ruta?: string
  ) {
    this.logger.info('-------OBTENER ARCHIVO ENCRYPTADO-------')
    const hashName = await TextService.hashing(name)

    const archivoMinIO = await this.minioService.obtenerArchivo(
      bucket,
      `${hash}${hashName}`,
      ruta || `/`
    )

    const archivoDesencriptado =
      await this.vaultService.desencriptarConLlaveEntidad({
        idEntidad: llaveEncriptacion,
        data: (archivoMinIO as Buffer).toString('utf8'),
      })

    return archivoDesencriptado
  }

  // ELIMINAR ARCHIVO ENCRYPTADO
  async eliminarArchivoEncriptado(
    bucket: string,
    hashName: string,
    hashAntiguo: string,
    hashNuevo: string,
    ruta: string
  ) {
    this.logger.info('-------ELIMINAR ARCHIVO ENCRYPTADO-------')

    if (hashAntiguo !== hashNuevo) {
      await this.minioService.eliminar(
        bucket,
        `${hashAntiguo}${hashName}`,
        ruta || '/'
      )
    }
  }

  async eliminarDocumentoCodificado(
    bucket: string,
    nombre: string,
    ruta: string
  ) {
    this.logger.info('-------ELIMINAR DOCUMENTO CODIFICADO-------')
    await this.minioService.eliminar(bucket, `${nombre}`, ruta || '/')
  }

  async eliminarArchivoEncrypt(
    bucket: string,
    hashArchivoEncriptado: string,
    llaveEncriptacion: string,
    name: string,
    ruta?: string
  ) {
    const hashName = await TextService.hashing(name)
    const hashArchivoDesencriptado =
      await this.vaultService.desencriptarConLlaveEntidad({
        idEntidad: llaveEncriptacion,
        data: hashArchivoEncriptado,
      })
    return await this.minioService.eliminar(
      bucket,
      `${hashArchivoDesencriptado}${hashName}`,
      ruta || `/`
    )
  }
}
