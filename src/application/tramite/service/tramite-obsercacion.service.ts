import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { TramiteObservacionRepository } from '../repository/tramite-observacion.repository'
import { ObservarTramitePasoDto } from '../dto'

@Injectable()
export class TramiteObservacionService {
  constructor(
    private observacionTramiteRepository: TramiteObservacionRepository
  ) {}

  async crearObservacion(
    ObservarTramitePaso: ObservarTramitePasoDto,
    idTramitePaso: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.observacionTramiteRepository.crearObservacion(
      { ...ObservarTramitePaso, idTramitePaso: idTramitePaso },
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerObservacionesDeUnTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await this.observacionTramiteRepository.listarObservacionesActivasDeTramiteCertificacion(
      idTramiteCertificacion,
      transaccion
    )
  }

  async tieneObservacionesActivas(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ): Promise<boolean> {
    return await this.observacionTramiteRepository.tieneObservacionesActivas(
      idTramiteCertificacion,
      transaccion
    )
  }
}
