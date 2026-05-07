import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { TipoTramiteArchivoEnum, TramiteArchivoEstado } from '../constants'
import { ActualizarTramiteArchivoDto, CrearTramiteArchivoDto } from '../dto'
import { TramiteArchivo } from '../entity/tramite-archivo.entity'

@Injectable()
export class TramiteArchivoRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .select(['tramiteArchivo'])
      .where({ idTramiteCertificacion })
      .getOne()
  }

  async buscarArchivoFormPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({ idTramitePaso, tipo: TipoTramiteArchivoEnum.FORMULARIO })
      .getOne()
  }

  async buscarArchivoFormDetallePDFPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({ idTramitePaso, tipo: TipoTramiteArchivoEnum.FORMULARIO_PDF })
      .getOne()
  }

  async obtenerPdfPorId(idTramitePaso: string, transaccion?: EntityManager) {
    const tipos = [
      TipoTramiteArchivoEnum.CERTIFICADO,
      TipoTramiteArchivoEnum.FORMULARIO_PDF,
    ]

    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({ idTramitePaso })
      .andWhere('tramiteArchivo.tipo IN(:...tipos)', { tipos })
      .getOne()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({ id })
      .getOne()
  }

  async crear(
    crearTramiteArchivoDto: CrearTramiteArchivoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .save(
        new TramiteArchivo({
          ...crearTramiteArchivoDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async actualizar(
    id: string,
    tramiteArchivoDto: ActualizarTramiteArchivoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .update(
        { id },
        { ...tramiteArchivoDto, usuarioModificacion: usuarioAuditoria }
      )
  }

  async obtenerArchivosPorClaveYIdPaso(
    idTramitePaso: string,
    clave: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({ idTramitePaso, clave: clave })
      .getOne()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async buscarArchivosRespaldosdeUnTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({ idTramitePaso, tipo: TipoTramiteArchivoEnum.RESPALDO })
      .getMany()
  }

  async eliminarArchivoLogica(
    idTramiteArchivo: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .update(
        { id: idTramiteArchivo },
        {
          estado: TramiteArchivoEstado.INACTIVO,
          usuarioModificacion: usuarioAuditoria,
        }
      )
  }

  async obtenerArchivosCertificadoPorIdPaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({
        idTramitePaso,
        tipo: TipoTramiteArchivoEnum.CERTIFICADO,
        estado: TramiteArchivoEstado.ACTIVO,
      })
      .getOne()
  }

  async obtenerTramiteArchivosPorIds(
    tramiteArchivosIds: string[],
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where('tramiteArchivo.clave IN (:...tramiteArchivosIds)', {
        tramiteArchivosIds,
      })
      .getMany()
  }

  async obtenerArchivoPorTipoPorIdPaso(
    idTramitePaso: string,
    tipo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({ idTramitePaso, tipo, estado: TramiteArchivoEstado.ACTIVO })
      .getOne()
  }

  async buscarPorCodigo(codigo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where({ codigo })
      .getOne()
  }

  async obtenerArchivoPorTipoTramite(
    idTramiteCertificacion: string,
    tipo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .where(
        'tramiteArchivo.idTramiteCertificacion = :idTramiteCertificacion',
        {
          idTramiteCertificacion,
        }
      )
      .andWhere('tramiteArchivo.tipo = :tipo', {
        tipo,
      })
      .getMany()
  }

  async obtenerArchivoPorHash(hash: string) {
    return await this.dataSource
      .getRepository(TramiteArchivo)
      .createQueryBuilder('tramiteArchivo')
      .leftJoinAndSelect(
        'tramiteArchivo.tramiteCertificacion',
        'tramiteCertificacion'
      )
      .leftJoinAndSelect('tramiteArchivo.entidad', 'entidad')
      .leftJoinAndSelect('tramiteCertificacion.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('tramiteArchivo.tramitePaso', 'tramitePaso')
      .where({ hash })
      .getOne()
  }

  async obtenerArchivoPorCodigoTransaccion(
    codigoTransaccion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteArchivo)
      .createQueryBuilder('t')
      .where(`t.metadata ? 'codigoTransaccion'`)
      .andWhere(`t.metadata->>'codigoTransaccion' = :codigoTransaccion`, {
        codigoTransaccion,
      })
      .getOne()
  }
}
