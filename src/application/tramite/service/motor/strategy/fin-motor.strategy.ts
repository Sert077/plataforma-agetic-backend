import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { EntityManager } from 'typeorm'
import { NodoMotor } from '../interface/motor.interface'
import { Injectable, NotFoundException } from '@nestjs/common'
import { BaseService } from '@/common/base'
import { TramitePasoService } from '../../tramite-paso.service'
import {
  ESTADO_EDITABLE_INICIAL,
  SOCKET_EVENTS,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import {
  EstadoNodoFin,
  TramiteCertificacionEstado,
} from '@/application/tramite/constants'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import { socktService } from '@/core/events/service/socket.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { Messages } from '@/common/constants/response-messages'
import dayjs from 'dayjs'

@Injectable()
export class FinPasoStrategy extends BaseService implements NodoMotor {
  constructor(
    private tramitePasoService: TramitePasoService,
    private tramiteCertificacionRepository: TramiteCertificacionRepository,
    private readonly socketService: socktService
  ) {
    super()
  }
  async crearTramitePaso(
    idNodo: string,
    idTramiteCertificacion: string,
    transaccion?: EntityManager,
    esReintento?: boolean,
    idPasoPisado?: string
  ): Promise<TramitePaso> {
    return await this.tramitePasoService.crear(
      {
        idNodo: idNodo,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        idTramiteCertificacion: idTramiteCertificacion,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
        esReintento,
        idPasoPisado,
        fechaInicioAtencion: dayjs().toDate(),
      },
      USUARIO_SISTEMA,
      transaccion
    )
  }
  async ejecutarNodo(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion?: EntityManager
  ) {
    this.logger.info(['------------ Se Ejecutara Nodo Fin Strategy ----------'])
    await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        estadoEditable: EstadoNodoFin.CONCLUIDO,
        fechaConclusionAtencion: dayjs().toDate(),
      },
      USUARIO_SISTEMA,
      transaccion
    )
    await this.tramiteCertificacionRepository.actualizar(
      tramiteCertificacion.id,
      {
        estado: TramiteCertificacionEstado.FINALIZADO,
        idTramitePasoActual: idTramitePaso,
        fechaConclusion: dayjs().toDate(),
      },
      USUARIO_SISTEMA,
      transaccion
    )

    this.socketService.emitir(SOCKET_EVENTS.TRAMITE.CONCLUIDO, {
      ius: tramiteCertificacion.idUsuarioSolicitante, //idUsuarioSolicitante
    })
    return true
  }
  async obtenerIdNodoSiguiente() {
    return await Promise.resolve('Not implemented')
  }

  // eslint-disable-next-line require-await
  async forzarEjecucion(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: any,
    session: SesionDto,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    transaccion: EntityManager
  ): Promise<boolean> {
    this.logger.info([
      'forzando nodo Fin con los siguientes datos:',
      `IdTramitePaso: ${idTramitePaso}`,
      `nodo: ${nodo}`,
      `idTramiteCertificacion: ${tramiteCertificacion.id}`,
      `body: ${body}`,
      `session: ${session}`,
    ])
    throw new NotFoundException(Messages.PASO_NO_HABILITADO)
  }

  async ejecutarNodoTest(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion: EntityManager
  ): Promise<boolean> {
    this.logger.info(
      '-----------------------------------------------TEST NODO FIN---------------------------'
    )
    return await this.ejecutarNodo(
      idTramitePaso,
      nodo,
      tramiteCertificacion,
      transaccion
    )
  }
}
