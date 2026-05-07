import { DataSource, EntityManager } from 'typeorm'
import { TramiteObservacion } from '../entity/tramite-observacion.entity'
import { Injectable } from '@nestjs/common'
import { TramitePasoEstado } from '../constants'

@Injectable()
export class TramiteObservacionRepository {
  constructor(private dataSource: DataSource) {}

  async crearObservacion(
    observacion: Partial<TramiteObservacion>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const repo = transaccion ?? this.dataSource

    return await repo.getRepository(TramiteObservacion).save(
      new TramiteObservacion({
        ...observacion,
        usuarioCreacion: usuarioAuditoria,
      })
    )
  }

  async listarObservacionesActivasDeTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const repo = (transaccion ?? this.dataSource)
      .getRepository(TramiteObservacion)
      .createQueryBuilder('tramiteObservacion')
      .leftJoin('tramiteObservacion.tramitePaso', 'tramitePaso')
      .leftJoin('tramitePaso.tramiteCertificacion', 'tramiteCertificacion')
      .select([
        'tramiteObservacion.id',
        'tramiteObservacion.observacion',

        'tramitePaso.id',
        'tramitePaso.estado',
        'tramitePaso.estadoBandeja',

        'tramiteCertificacion.id',
      ])
      .where('tramiteCertificacion.id =:idTramiteCertificacion', {
        idTramiteCertificacion,
      })
      .andWhere('tramitePaso.estado =:estadoPaso', {
        estadoPaso: TramitePasoEstado.ACTIVO,
      })
    return await repo.getMany()
  }

  async tieneObservacionesActivas(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ): Promise<boolean> {
    const repo = (transaccion ?? this.dataSource)
      .getRepository(TramiteObservacion)
      .createQueryBuilder('tramiteObservacion')
      .leftJoin('tramiteObservacion.tramitePaso', 'tramitePaso')
      .leftJoin('tramitePaso.tramiteCertificacion', 'tramiteCertificacion')
      .where('tramiteCertificacion.id = :idTramiteCertificacion', {
        idTramiteCertificacion,
      })
      .andWhere('tramitePaso.estado = :estadoPaso', {
        estadoPaso: TramitePasoEstado.ACTIVO,
      })

    return await repo.getExists()
  }
}
