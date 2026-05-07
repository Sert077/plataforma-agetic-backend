import { Nodo } from '@/application/flujo/entity/nodo.entity'
import {
  EstadoPago,
  TramiteCertificacionEstado,
} from '@/application/tramite/constants'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { BaseService } from '@/common/base'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { Messages } from '@/common/constants/response-messages'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { RolEnum } from '@/core/authorization/rol.enum'
import { Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { MapperService } from '../../mapper/mapper.service'
import { PPEEntradaType } from '../../mapper/types/entradaNodos'
import { TramitePasoService } from '../../tramite-paso.service'
import { TramiteProductoService } from '../../tramite-producto.service'
import { NodoMotor } from '../interface/motor.interface'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import { SesionDto } from '@/common/dto/sesion.dto'
import {
  CrearTramiteProductoDto,
  ProductoConfig,
} from '@/application/tramite/dto'
import dayjs from 'dayjs'

const UNIT_OTRO = 62

@Injectable()
export class PagoPasoStrategy extends BaseService implements NodoMotor {
  constructor(
    private readonly mapperService: MapperService,
    private readonly tramitePasoService: TramitePasoService,
    private readonly tramiteProductoService: TramiteProductoService,
    private readonly usuarioRolRepository: UsuarioRolRepository,
    private readonly tramiteCertificacionRepository: TramiteCertificacionRepository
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
        idNodo,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        idTramiteCertificacion,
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
      '------------ Se Ejecutara Nodo Pago Strategy ----------',
    ])
    const { id, idUsuarioSolicitante } = tramiteCertificacion

    await this.asignarUsuario(idTramitePaso, idUsuarioSolicitante, transaccion)

    const { precios } = (await this.mapperService.obtenerDatosEntrada(
      id,
      nodo,
      { idUsuarioSolicitante },
      transaccion
    )) as PPEEntradaType

    const productosConfig = nodo.configuracion.productos as ProductoConfig[]

    const productos = this.generarDetalleLiquidacion(precios, productosConfig)

    await this.tramiteProductoService.crearProductos(
      productos,
      idTramitePaso,
      USUARIO_SISTEMA,
      transaccion
    )
    if (tramiteCertificacion.estado === TramiteCertificacionEstado.BORRADOR) {
      await this.tramiteCertificacionRepository.actualizar(
        tramiteCertificacion.id,
        { estado: TramiteCertificacionEstado.ACTIVO },
        USUARIO_SISTEMA,
        transaccion
      )
    }

    return true
  }

  async obtenerIdNodoSiguiente(conexiones: Conexion[]) {
    return await Promise.resolve(conexiones[0].destino)
  }

  private async asignarUsuario(
    idTramitePaso: string,
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    const usuarioRolSolicitante =
      await this.usuarioRolRepository.obtenerPorIdUsuarioYrol(
        idUsuario,
        RolEnum.SOLICITANTE,
        transaccion
      )

    if (!usuarioRolSolicitante) {
      throw new NotFoundException(Messages.NOT_FOUND_SOLICITANTE)
    }

    await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        estadoEditable: EstadoPago.PENDIENTE_DE_PAGO,
        idUsuarioRol: usuarioRolSolicitante.id,
      },
      USUARIO_SISTEMA,
      transaccion
    )
  }

  private generarDetalleLiquidacion(
    precios: Record<string, any>,
    productosConfig: ProductoConfig[]
  ) {
    const detalleLiquidacion: CrearTramiteProductoDto[] = productosConfig.map(
      (producto) => ({
        codigo: producto.codigo,
        actividadEconomica: '620100',
        descripcion: producto.descripcion,
        precioUnitario: precios[producto.codigo],
        unidadMedida: UNIT_OTRO,
        cantidad: producto.cantidad,
      })
    )
    return detalleLiquidacion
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
      'forzando nodo Pago con los siguientes datos:',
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
      '-----------------------------------------------TEST NODO PAGO---------------------------'
    )
    const result = await this.ejecutarNodo(
      idTramitePaso,
      nodo,
      tramiteCertificacion,
      transaccion
    )

    if (result) {
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          estadoEditable: EstadoPago.PAGADO_VERIFICADO,
          estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        },
        USUARIO_SISTEMA,
        transaccion
      )
    }
    return result
  }
}
