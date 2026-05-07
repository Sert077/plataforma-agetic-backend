import { BaseService } from '@/common/base'
import { Injectable, NotFoundException } from '@nestjs/common'
import {
  ActualizarEstadoTramitePasoOperador,
  CrearTramitePasoOperadorDto,
} from '../dto'
import { EntityManager } from 'typeorm'
import { TramitePasoOperadorRepository } from '../repository/tramite-paso-operador.repository'
import { Messages } from '@/common/constants/response-messages'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { TramitePasoOperadorEstado } from '../constants'

@Injectable()
export class TramitePasoOperadorService extends BaseService {
  constructor(
    private readonly tramitePasoOperadorRepository: TramitePasoOperadorRepository
  ) {
    super()
  }

  async obtenerPorId(id: string, transaccion?: EntityManager) {
    const tramitePasoOperador =
      await this.tramitePasoOperadorRepository.obtenerPorId(id, transaccion)

    if (!tramitePasoOperador) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }

    return tramitePasoOperador
  }

  async obtenerPorIdUsuarioRolActivo(
    idUsuarioRol: string,
    transaccion?: EntityManager
  ) {
    const tramitePasoOperador =
      await this.tramitePasoOperadorRepository.obtenerPorIdUsuarioRolActivo(
        idUsuarioRol,
        transaccion
      )

    if (!tramitePasoOperador) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }

    return tramitePasoOperador
  }

  async crear(
    crearTramitePasoOperadorDto: CrearTramitePasoOperadorDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.tramitePasoOperadorRepository.crear(
      crearTramitePasoOperadorDto,
      usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(TramitePasoOperadorRepository)
  async actualizarObservacionInactivar(
    idUsuarioRol: string,
    observacion: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const tramitePasoOperadorActual = await this.obtenerPorIdUsuarioRolActivo(
      idUsuarioRol,
      transaccion
    )

    // Agregamos una observación e inactivamos
    await this.tramitePasoOperadorRepository.actualizar(
      tramitePasoOperadorActual.id,
      { observacion, estado: TramitePasoOperadorEstado.INACTIVO },
      usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(TramitePasoOperadorRepository)
  async activar(
    id: string,
    actualizarEstadoTramitePasoOperador: ActualizarEstadoTramitePasoOperador,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const TramitePasoOperador = await this.obtenerPorId(id, transaccion)

    await this.tramitePasoOperadorRepository.actualizar(
      id,
      actualizarEstadoTramitePasoOperador,
      usuarioAuditoria,
      transaccion
    )

    return { id: TramitePasoOperador.id }
  }

  @TransaccionOpcional(TramitePasoOperadorRepository)
  async inactivar(
    id: string,
    actualizarEstadoTramitePasoOperador: ActualizarEstadoTramitePasoOperador,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const TramitePasoOperador = await this.obtenerPorId(id, transaccion)

    await this.tramitePasoOperadorRepository.actualizar(
      id,
      actualizarEstadoTramitePasoOperador,
      usuarioAuditoria,
      transaccion
    )

    return { id: TramitePasoOperador.id }
  }
}
