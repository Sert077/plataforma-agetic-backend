import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { StatusBandejaTramitePaso } from '@/common/constants'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { BadRequestException, Inject, NotFoundException } from '@nestjs/common'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { EntityManager } from 'typeorm'
import {
  CaminoTramiteCertificacion,
  EstadoCertificado,
  EstadoFormulario,
  EstadoPago,
} from '../../../constants'
import { TramiteCertificacionRepository } from '../../../repository/tramite-certificacion.repository'
import { BitacoraTramiteService } from '../../bitacora-tramite.service'
import { TipoNodo } from '../../mapper/data-mapper.factory'
import { RUN_MOTOR } from '../../motor/tramite-motor.service'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { interpretarEstadoCustom } from '@/common/utils/interprete-estados'
import { SesionDto } from '@/common/dto/sesion.dto'
import dayjs from 'dayjs'

export type AccionPago =
  | 'pagar'
  | 'notificar_pagado'
  | 'notificar_pago_fallido'
  | 'notificar_pago_anulado'
  | 'notificar_pago_expirado'
  | 'continuar'

export type AccionFormulario =
  | 'reclamar'
  | 'firmar'
  | 'firmar_rectificado'
  | 'continuar'
  | 'observar'
  | 'rechazar'
  | 'guardar'
  | 'solicitar_aprobacion'
  | 'notificar_aprobacion_fallido'
  | 'notificar_aprobacion_cancelado'
  | 'notificar_aprobado'

export type AccionCertificado = 'reclamar' | 'firmar' | 'continuar'

export type TransicionTramite =
  | AccionPago
  | AccionFormulario
  | AccionCertificado

export type EstadoTramite = EstadoPago | EstadoFormulario | EstadoCertificado

export interface TransicionArgs {
  idTramiteCertificacion: string
  session: SesionDto
}

export interface AccionType {
  accion: string
  estadoSiguiente: EstadoTramite
}

export type Estados = Partial<
  Record<EstadoTramite, Partial<Record<TransicionTramite, AccionType>>>
>

export type Acciones = Record<string, (...args: any) => Promise<any>>

export interface MaquinaEstados {
  tipo: TipoNodo
  estadoInicial: EstadoTramite
  estados: Estados
  acciones: Acciones
  estadosAvance: EstadoTramite[]
  obtenerIdNodoSiguiente: (conexiones: Conexion[], accion?: string) => string
}

export abstract class TransicionService {
  @Inject(TramiteCertificacionService)
  tramiteCertificacionService: TramiteCertificacionService

  @Inject(TramiteCertificacionRepository)
  tramiteCertificacionRepository: TramiteCertificacionRepository

  @Inject(TramitePasoService)
  private tramitePasoService: TramitePasoService

  @Inject(BitacoraTramiteService)
  private bitacoraTramiteService: BitacoraTramiteService

  @Inject(ConexionService)
  private conexionService: ConexionService

  @Inject(FormularioService)
  private formularioService: FormularioService

  @Inject(EventEmitter2)
  private eventEmitter: EventEmitter2

  private maquinaEstados: MaquinaEstados

  constructor(maquinaEstados: MaquinaEstados) {
    this.maquinaEstados = maquinaEstados
  }

  @TransaccionOpcional(TramiteCertificacionRepository)
  async ejecutar<T extends TransicionArgs>(
    transicion: TransicionTramite,
    args: T,
    transaccion?: EntityManager
  ): Promise<any> {
    const { idTramiteCertificacion, session } = args

    const { tipo, estadosAvance, obtenerIdNodoSiguiente } = this.maquinaEstados

    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    const tramitePaso = tramiteCertificacion.tramitePasoActual

    const estadoActual = tramitePaso.estadoEditable as EstadoTramite
    const nodoActual = tramitePaso.nodo.tipo

    const esNodoValido = nodoActual === tipo

    if (!esNodoValido) {
      throw new BadRequestException(
        `${transicion}, no es una transición valida para el nodo actual (${nodoActual})`
      )
    }

    const accionConfig =
      this.maquinaEstados.estados?.[estadoActual]?.[transicion]

    if (!accionConfig) {
      throw new BadRequestException(
        `${transicion}, no es una transición valida desde el estado ${estadoActual}`
      )
    }

    const ejecutarFuncion = this.maquinaEstados.acciones[accionConfig.accion]
    const estadoSiguiente = accionConfig.estadoSiguiente

    const arrayArgs = Object.values(args)

    const respuesta = await ejecutarFuncion(...arrayArgs, transaccion)

    await this.tramitePasoService.actualizar(
      tramitePaso.id,
      { estadoEditable: estadoSiguiente },
      session.usuarioAuditoria,
      transaccion
    )

    const esEstadoAvance = estadosAvance.includes(estadoSiguiente)

    if (esEstadoAvance) {
      const conexiones = await this.conexionService.obtenerConexionesDeUnNodo(
        tramitePaso.nodo.id,
        transaccion
      )

      const existeConexion = conexiones.length

      if (!existeConexion) {
        throw new NotFoundException(
          `No se encontró una conexión de salida para el nodo actual ${nodoActual}.`
        )
      }

      const idNodoSiguiente = obtenerIdNodoSiguiente(conexiones, transicion)

      await this.tramitePasoService.actualizar(
        tramitePaso.id,
        {
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
          estadoCustom: interpretarEstadoCustom(
            tramitePaso.nodo.configuracion,
            StatusBandejaTramitePaso.CONCLUIDO
          ),
          fechaConclusionAtencion: dayjs().toDate(),
        },
        session.usuarioAuditoria,
        transaccion
      )

      // Actualizamos el camino del trámite en caso de rechazo
      if (transicion === 'rechazar') {
        await this.tramiteCertificacionRepository.actualizarCamino(
          tramiteCertificacion.id,
          CaminoTramiteCertificacion.RECHAZADO,
          session.usuarioAuditoria,
          transaccion
        )
      }

      this.eventEmitter.emit(RUN_MOTOR, idNodoSiguiente, tramiteCertificacion)
    }

    return respuesta
  }
}
