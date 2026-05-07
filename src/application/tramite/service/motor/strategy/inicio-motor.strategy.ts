import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { EntityManager } from 'typeorm'
import { NodoMotor } from '../interface/motor.interface'
import { Injectable, NotFoundException } from '@nestjs/common'
import { TramitePasoService } from '../../tramite-paso.service'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { BaseService } from '@/common/base'
import { EstadoNodoInicio } from '@/application/tramite/constants'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { SesionDto } from '@/common/dto/sesion.dto'
import { Messages } from '@/common/constants/response-messages'
import dayjs from 'dayjs'

@Injectable()
export class InicioPasoStrategy extends BaseService implements NodoMotor {
  constructor(private tramitePasoService: TramitePasoService) {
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
    this.logger.info([
      '------------ Se Ejecutara Nodo Inicio Strategy ----------',
    ])
    await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        estadoEditable: EstadoNodoInicio.INICIADO,
        fechaConclusionAtencion: dayjs().toDate(),
      },
      USUARIO_SISTEMA,
      transaccion
    )
    return true
  }
  async obtenerIdNodoSiguiente(conexiones: Conexion[]) {
    return await Promise.resolve(conexiones[0].destino)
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
      'forzando nodo Inicio con los siguientes datos:',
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
      '-----------------------------------------------TEST NODO INICIO---------------------------'
    )
    return await this.ejecutarNodo(
      idTramitePaso,
      nodo,
      tramiteCertificacion,
      transaccion
    )
  }
}
