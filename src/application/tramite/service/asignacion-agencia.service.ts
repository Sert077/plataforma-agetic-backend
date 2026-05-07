import { EntidadService } from '@/application/entidad/service/entidad.service'
import { BaseService } from '@/common/base'
import { Messages } from '@/common/constants/response-messages'
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { TramiteEntidadEstado } from '../constants'
import { AsignacionAgenciaDto } from '../dto/tramite-entidad.dto'
import { TramiteEntidad } from '../entity/tramite-entidad.entity'
import { TramiteEntidadRepository } from '../repository/tramite-entidad.repository'
import { SesionDto } from '@/common/dto/sesion.dto'
import { TramiteCertificacion } from '../entity/tramite-certificacion.entity'

@Injectable()
export class AsignacionAgenciaService extends BaseService {
  constructor(
    @Inject(TramiteEntidadRepository)
    private tramiteEntidadRepository: TramiteEntidadRepository,
    private readonly entidadService: EntidadService
  ) {
    super()
  }

  async asignar(
    dto: AsignacionAgenciaDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const { idTramiteCertificacion, idAgencias } = dto

    const promises = idAgencias.map(async (idEntidad) => {
      return await this.entidadService.obtenerEntidad(idEntidad, transaccion)
    })
    await Promise.all(promises)

    const asignaciones = idAgencias.map((idAgencia) => {
      return new TramiteEntidad({
        idTramiteCertificacion,
        idEntidad: idAgencia,
        usuarioCreacion: usuarioAuditoria,
      })
    })

    return await this.tramiteEntidadRepository.crearMultiple(
      asignaciones,
      transaccion
    )
  }

  async obtenerAsignaciones(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const asignaciones =
      await this.tramiteEntidadRepository.obtenerPorIdTramiteCertificacion(
        idTramiteCertificacion,
        transaccion
      )
    return asignaciones
  }

  async desasignar(idTramiteEntidades: string[], transaccion?: EntityManager) {
    const promises = idTramiteEntidades.map(async (idEntidad) => {
      return await this.obtenerPorId(idEntidad, transaccion)
    })
    await Promise.all(promises)

    const promesas = idTramiteEntidades.map(async (idTramiteEntidad) => {
      return await this.tramiteEntidadRepository.actualizar(
        idTramiteEntidad,
        { estado: TramiteEntidadEstado.INACTIVO },
        transaccion
      )
    })
    return await Promise.all(promesas)
  }

  async obtenerPorId(idTramiteEntidad: string, transaccion?: EntityManager) {
    const tramiteEntidad = await this.tramiteEntidadRepository.obtenerPorId(
      idTramiteEntidad,
      transaccion
    )
    if (!tramiteEntidad) {
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_ENTIDAD)
    }
    return tramiteEntidad
  }

  validarAsignacion(
    tramiteCertificacion: TramiteCertificacion,
    agencias: TramiteEntidad[],
    session: SesionDto
  ) {
    if (agencias.length > 0) {
      const esReclamoValido = agencias.some(
        (agencia) => agencia.idEntidad === session.idEntidad
      )
      if (!esReclamoValido) {
        throw new BadRequestException(Messages.INVALID_RECLAMO_TRAMITE)
      }
    } else {
      const esReclamoValido =
        tramiteCertificacion.tramite.idEntidad === session.idEntidad
      if (!esReclamoValido)
        throw new BadRequestException(Messages.INVALID_RECLAMO_TRAMITE)
    }
  }
}
