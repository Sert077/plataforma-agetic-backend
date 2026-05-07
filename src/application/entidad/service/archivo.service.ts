import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { EntityManager } from 'typeorm'
import * as path from 'path'

import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { ArchivoRepository } from '../repository'
import { Messages } from '@/common/constants/response-messages'
import { ArchivoEstado } from '../constants'
import { BaseService } from '@/common/base'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { AppMineType } from '@/core/external-services/minio-client/files/app-mine-type'

@Injectable()
export class ArchivoService extends BaseService {
  constructor(
    @Inject(ArchivoRepository)
    private readonly archivoRepository: ArchivoRepository,
    private readonly configService: ConfigService,
    private readonly minioFileService: FileMinIOService
  ) {
    super()
  }

  async listar(idEntidad: string, transaccion?: EntityManager) {
    return await this.archivoRepository.listar(idEntidad, transaccion)
  }

  async obtenerPorId(idArchivo: string, transaccion?: EntityManager) {
    const archivo = await this.archivoRepository.buscarPorId(
      idArchivo,
      transaccion
    )
    if (!archivo) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)

    return archivo
  }

  @TransaccionOpcional(ArchivoRepository)
  async guardar(
    idEntidad: string,
    tipo: string,
    file: BufferedFile,
    usuarioAuditoria: string,
    temporal: boolean = false,
    transaccion?: EntityManager
  ) {
    const nombre = path.basename(file.originalname)
    const archivo = await this.archivoRepository.crear(
      {
        idEntidad,
        nombre,
        tipo,
        temporal,
        mimetype: file.mimetype,
      },
      usuarioAuditoria,
      transaccion
    )

    await this.minioFileService.guardarArchivo(
      this.configService.get('BUCKET_FILES') || 'archivos',
      file,
      archivo.id, // identificador del archivo en MinIO
      `${idEntidad}/` // identificador de la unidad y la carpeta contenedora
    )

    return archivo
  }

  @TransaccionOpcional(ArchivoRepository)
  async modificar(
    archivo: { idArchivo: string; idEntidad: string; file: BufferedFile },
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const archivoObtenido = await this.obtenerPorId(
      archivo.idArchivo,
      transaccion
    )

    const file = archivo?.file
    const archivoActualizado = await this.archivoRepository.actualizar(
      archivoObtenido.id,
      { nombre: path.basename(file.originalname), mimetype: file.mimetype },
      usuarioAuditoria,
      transaccion
    )

    const bucket = this.configService.get('BUCKET_FILES') || 'archivos'
    await this.minioFileService.eliminarArchivo(
      bucket,
      `${archivoObtenido.id}`,
      `${archivo.idEntidad}/`
    )

    await this.minioFileService.guardarArchivo(
      bucket,
      file,
      archivo.idArchivo, // identificador del archivo en MinIO
      `${archivo.idEntidad}/` // identificador de la unidad y la carpeta contenedora
    )

    return archivoActualizado
  }

  async obtener(
    idArchivo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const archivo = await this.obtenerPorId(idArchivo, transaccion)
    const archivoMinio = await this.minioFileService.obtenerArchivo(
      this.configService.get('BUCKET_FILES') || 'archivos',
      `${idArchivo}`,
      `${idEntidad}/`
    )
    return {
      id: idArchivo,
      originalname: archivo.nombre,
      type: archivo.mimetype,
      typefile: path.extname(archivo.nombre).slice(1),
      base64: archivoMinio.toString('base64'),
    }
  }

  async clonar(
    idArchivo: string,
    idEntidad: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const archivo = await this.obtenerPorId(idArchivo, transaccion)
    const archivoMinio = await this.minioFileService.obtenerArchivo(
      this.configService.get('BUCKET_FILES') || 'archivos',
      `${idArchivo}`,
      `${idEntidad}/`
    )

    const archivoClon = await this.archivoRepository.crear(
      {
        idEntidad,
        nombre: archivo.nombre,
        tipo: archivo.tipo,
        temporal: archivo.temporal,
        mimetype: archivo.mimetype,
      },
      usuarioAuditoria,
      transaccion
    )

    await this.minioFileService.guardarArchivo(
      this.configService.get('BUCKET_FILES') || 'archivos',
      {
        buffer: archivoMinio,
        originalname: archivo.nombre,
        encoding: 'UTF-8',
        mimetype: archivo.mimetype as AppMineType,
        size: archivoMinio.length,
      } satisfies BufferedFile,
      archivoClon.id,
      `${idEntidad}/`
    )

    return archivoClon
  }

  @TransaccionOpcional(ArchivoRepository)
  async eliminar(
    idArchivo: string,
    idEntidad: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const archivo = await this.obtenerPorId(idArchivo, transaccion)
    await this.archivoRepository.actualizar(
      idArchivo,
      { estado: ArchivoEstado.BORRADO },
      usuarioAuditoria,
      transaccion
    )

    return await this.minioFileService.eliminarArchivo(
      this.configService.get('BUCKET_FILES') || 'archivos',
      `${archivo.id}`,
      `${idEntidad}/`
    )
  }

  async obtenerLogoYMarcaPorEntidad(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.archivoRepository.obtenerLogoYMarcaPorEntidad(
      idEntidad,
      transaccion
    )
  }

  async obtenerLogoPorEntidad(idEntidad: string, transaccion?: EntityManager) {
    const archivoLogo = await this.archivoRepository.obtenerLogoPorEntidad(
      idEntidad,
      transaccion
    )
    if (!archivoLogo) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)

    return archivoLogo
  }

  async obtenerMarcaAguaPorEntidad(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const marcaAgua = await this.archivoRepository.obtenerMarcaAguaPorEntidad(
      idEntidad,
      transaccion
    )
    if (!marcaAgua) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)

    return marcaAgua
  }
}
