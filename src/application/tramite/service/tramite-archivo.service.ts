import {
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { EntidadService } from '@/application/entidad/service/entidad.service'
import { Messages } from '@/common/constants/response-messages'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { BaseService } from '../../../common/base'
import { TipoTramiteArchivoEnum } from '../constants'
import { TramiteArchivoRepository } from '../repository/tramite-archivo.repository'
import { ConfigService } from '@nestjs/config'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { TextService } from '@/common/lib/text.service'
import { IntegridadFormDetalleType } from './mapper/types/entradaNodos'
import { MetadataKey } from '@/common/constants'
import { ArchivoBase64 } from '@/application/entidad/dtos'
import { ActualizarTramiteArchivoDto, CrearTramiteArchivoDto } from '../dto'

export interface GuardaFormDetalleDto {
  idTramiteCertificacion: string
  idTramitePaso: string
  idEntidad: string
  formDetalle: any
  integridadFormDetalle?: Record<string, IntegridadFormDetalleType>
}

@Injectable()
export class TramiteArchivoService extends BaseService {
  constructor(
    @Inject(TramiteArchivoRepository)
    private readonly tramiteArchivoRepository: TramiteArchivoRepository,
    private readonly entidadService: EntidadService,
    private readonly configService: ConfigService,
    private readonly minioFileService: FileMinIOService
  ) {
    super()
  }

  async crear(
    tramiteArchivoDto: CrearTramiteArchivoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nuevoTramitePaso = await this.tramiteArchivoRepository.crear(
      tramiteArchivoDto,
      usuarioAuditoria,
      transaccion
    )
    return nuevoTramitePaso
  }

  async obtenerPorId(idTramiteArchivo: string, transaccion?: EntityManager) {
    const tramiteArchivo = await this.tramiteArchivoRepository.buscarPorId(
      idTramiteArchivo,
      transaccion
    )
    if (!tramiteArchivo)
      throw new PreconditionFailedException(Messages.NOT_FOUND_TRAMITE_ARCHIVO)

    return tramiteArchivo
  }

  @TransaccionOpcional(TramiteArchivoRepository)
  async actualizar(
    idTramiteArchivo: string,
    tramiteArchivoDto: ActualizarTramiteArchivoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const tramiteArchivo = await this.obtenerPorId(
      idTramiteArchivo,
      transaccion
    )

    await this.tramiteArchivoRepository.actualizar(
      tramiteArchivo.id,
      tramiteArchivoDto,
      usuarioAuditoria,
      transaccion
    )
    return { id: tramiteArchivo.id }
  }

  async guardarFormDetalle(
    guardarFormDetalle: GuardaFormDetalleDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const {
      idTramiteCertificacion,
      idTramitePaso,
      idEntidad,
      formDetalle,
      integridadFormDetalle,
    } = guardarFormDetalle

    const entidad = await this.entidadService.obtenerArbolEntidad(
      idEntidad,
      transaccion
    )

    const archivoPaso = await this.obtenerArchivosDetalleDeUnTramitePaso(
      idTramitePaso,
      transaccion
    )

    const idTramiteArchivo = archivoPaso?.id
      ? archivoPaso.id
      : TextService.generateUuid()

    const { hash } = await this.minioFileService.guardarArchivoEncriptado(
      `${process.env.BUCKET_WORKFLOW}` || 'tramites',
      JSON.stringify(formDetalle),
      entidad.idRaiz,
      idTramiteArchivo,
      `${idTramiteCertificacion}/`
    )

    //si el paso tiene un archivo solo actualizamos su hash
    if (archivoPaso) {
      await this.actualizar(
        idTramiteArchivo,
        { hash: hash },
        usuarioAuditoria,
        transaccion
      )
      return
    }

    await this.crear(
      {
        id: idTramiteArchivo,
        idTramitePaso,
        idTramiteCertificacion,
        idEntidad: entidad.idRaiz,
        hash,
        tipo: TipoTramiteArchivoEnum.FORMULARIO,
        metadata: {
          [MetadataKey.INTEGRITY]: integridadFormDetalle,
        },
      },
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerFormDetallePorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const archivoForm =
      await this.tramiteArchivoRepository.buscarArchivoFormPorIdTramitePaso(
        idTramitePaso,
        transaccion
      )

    if (!archivoForm) {
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_ARCHIVO)
    }

    const formularioDetalle =
      await this.minioFileService.obtenerArchivoEncriptado(
        `${process.env.BUCKET_WORKFLOW}` || 'tramites',
        archivoForm.hash || '',
        archivoForm.idEntidad,
        archivoForm.id,
        `${archivoForm.idTramiteCertificacion}/`
      )

    return JSON.parse(formularioDetalle)
  }

  async obtenerArchivosDetalleDeUnTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await this.tramiteArchivoRepository.buscarArchivoFormPorIdTramitePaso(
      idTramitePaso,
      transaccion
    )
  }

  async obtenerArchivosPorClaveYIdPaso(
    idTramitePaso: string,
    clave: string,
    transaccion?: EntityManager
  ) {
    return await this.tramiteArchivoRepository.obtenerArchivosPorClaveYIdPaso(
      idTramitePaso,
      clave,
      transaccion
    )
  }

  async EliminarArchivosDeRespaldoAnterioresDeUnPaso(
    idTramitePaso: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const archivosAnteriores =
      await this.tramiteArchivoRepository.buscarArchivosRespaldosdeUnTramitePaso(
        idTramitePaso,
        transaccion
      )

    for await (const archivo of archivosAnteriores) {
      await this.tramiteArchivoRepository.eliminarArchivoLogica(
        archivo.id,
        usuarioAuditoria,
        transaccion
      )
    }
  }

  async obtenerArchivosCertificadoPorIdPaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const tramiteArchivo =
      await this.tramiteArchivoRepository.obtenerArchivosCertificadoPorIdPaso(
        idTramitePaso,
        transaccion
      )

    if (!tramiteArchivo) {
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_ARCHIVO)
    }

    return tramiteArchivo
  }

  async obtenerArchivosTipoCertificadoPorIdPaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const archivosTramite =
      await this.tramiteArchivoRepository.obtenerArchivosCertificadoPorIdPaso(
        idTramitePaso,
        transaccion
      )

    if (!archivosTramite) return null

    const archivo = await this.minioFileService.obtenerArchivoEncriptado(
      `${process.env.BUCKET_WORKFLOW}` || 'tramites',
      archivosTramite.hash || '',
      archivosTramite.idEntidad,
      archivosTramite.id,
      `${archivosTramite.idTramiteCertificacion}/`
    )
    const response: ArchivoBase64 = {
      originalname: archivosTramite.nombre ?? 'Certificado.pdf',
      typefile: `pdf`,
      type: `application/pdf`,
      base64: archivo,
      id: archivosTramite.id,
      estado: archivosTramite.estado,
      idTramitePaso: archivosTramite.idTramitePaso,
      firmado: archivosTramite.firmado,
    }
    return response
  }

  async obtenerArchivoPorTipoPorIdPaso(
    idTramitePaso: string,
    tipo: string,
    transaccion?: EntityManager
  ) {
    const archivo =
      await this.tramiteArchivoRepository.obtenerArchivoPorTipoPorIdPaso(
        idTramitePaso,
        tipo,
        transaccion
      )

    if (!archivo) {
      return
    }

    return {
      ...archivo,
      base64: await this.minioFileService.obtenerArchivoEncriptado(
        this.configService.get('BUCKET_WORKFLOW') || 'tramites',
        archivo.hash || '',
        archivo.idEntidad,
        archivo.id,
        `${archivo.idTramiteCertificacion}/`
      ),
    }
  }

  async generarPdfFormularioGuardarMinIO(
    formularioPdf: any,
    idEntidadRaiz: string,
    idTramiteCertificacion: string,
    idTramiteArchivo
  ) {
    const hashArchivo = await this.minioFileService.guardarArchivoEncriptado(
      this.configService.get('BUCKET_WORKFLOW') || 'tramites',
      formularioPdf.base64,
      idEntidadRaiz,
      idTramiteArchivo,
      `${idTramiteCertificacion}/`
    )

    return {
      formularioPdf: {
        base64: formularioPdf.base64,
        hash: hashArchivo.hash,
      },
    }
  }

  async obtenerArchivosPorTipoPorIdPaso(
    idTramitePaso: string,
    tipo: string,
    transaccion?: EntityManager
  ) {
    const archivos =
      await this.tramiteArchivoRepository.obtenerArchivoPorTipoPorIdPaso(
        idTramitePaso,
        tipo,
        transaccion
      )

    return archivos
  }

  async guardarDocumentoFirmado(
    base64: string,
    idEntidadRaiz: string,
    idTramiteCertificacion: string,
    idTramiteArchivo: string
  ) {
    const hashArchivo = await this.minioFileService.guardarArchivoEncriptado(
      this.configService.get('BUCKET_WORKFLOW') || 'tramites',
      base64,
      idEntidadRaiz,
      idTramiteArchivo,
      `${idTramiteCertificacion}/`
    )

    return hashArchivo
  }

  async obtenerArchivosFormulario(idTramiteCertificacion: string) {
    const archivos =
      await this.tramiteArchivoRepository.obtenerArchivoPorTipoTramite(
        idTramiteCertificacion,
        TipoTramiteArchivoEnum.FORMULARIO_PDF
      )

    const documentos: ArchivoBase64[] = []
    for (const archivo of archivos) {
      if (!archivo?.hash) return

      const base64 = await this.minioFileService.obtenerArchivoEncriptado(
        `${process.env.BUCKET_WORKFLOW}` || 'tramites',
        archivo.hash,
        archivo.idEntidad,
        archivo.id,
        `${idTramiteCertificacion}/`
      )

      const response = {
        originalname: archivo.nombre ?? 'Formulario.pdf',
        typefile: `pdf`,
        type: `application/pdf`,
        base64: base64,
        aprobado: archivo.aprobado,
        firmado: archivo.firmado,
      }

      documentos.push(response)
    }

    return documentos
  }

  async obtenerFormDetallePDFPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const archivoForm =
      await this.tramiteArchivoRepository.buscarArchivoFormDetallePDFPorIdTramitePaso(
        idTramitePaso,
        transaccion
      )

    if (!archivoForm) {
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_ARCHIVO)
    }

    if (!archivoForm.hash) {
      throw new NotFoundException('Archivo incorrecto')
    }

    const base64 = await this.minioFileService.obtenerArchivoEncriptado(
      `${process.env.BUCKET_WORKFLOW}` || 'tramites',
      archivoForm.hash,
      archivoForm.idEntidad,
      archivoForm.id,
      `${archivoForm.idTramiteCertificacion}/`
    )

    return {
      originalname: archivoForm.nombre ?? 'Formulario.pdf',
      type: 'pdf',
      typefile: 'pdf',
      base64: base64,
      aprobado: archivoForm.aprobado,
      firmado: archivoForm.firmado,
    }
  }

  async obtenerArchivoPorHash(hash: string) {
    return await this.tramiteArchivoRepository.obtenerArchivoPorHash(hash)
  }

  async obtenerArchivoPorCodigoTransaccion(codigoTransaccion: string) {
    const tramiteArchivo =
      await this.tramiteArchivoRepository.obtenerArchivoPorCodigoTransaccion(
        codigoTransaccion
      )

    if (!tramiteArchivo)
      throw new PreconditionFailedException(Messages.NOT_FOUND_TRAMITE_ARCHIVO)

    const archivoCertificado =
      await this.minioFileService.obtenerArchivoEncriptado(
        `${process.env.BUCKET_WORKFLOW}` || 'tramites',
        tramiteArchivo.hash || '',
        tramiteArchivo.idEntidad,
        tramiteArchivo.id,
        `${tramiteArchivo.idTramiteCertificacion}/`
      )

    return { documento: archivoCertificado }
  }
}
