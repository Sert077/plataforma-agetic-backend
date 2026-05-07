import { BaseService } from '@/common/base'
import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { MapperService } from './mapper/mapper.service'
import { TramitePasoRepository } from '../repository/tramite-paso.repository'
import { EntityManager } from 'typeorm'
import { SesionDto } from '@/common/dto/sesion.dto'
import { TramitePasoInfo } from '../interfaces/TramiteCategoriaSincro'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { TramiteCertificacionRepository } from '../repository/tramite-certificacion.repository'
import { DerivarASiguientePasoDto } from '../dto/tramite-certificacion.dto'
import { TramiteMotorService1 } from './motor/tramite-motor.service'
import { validarBodyConStructura } from '../util/EstructuraYJSON'
import { ForzarPasoDto } from '../dto'

@Injectable()
export class TramiteSupervisoService extends BaseService {
  constructor(
    private readonly tramiteCertificacionRepository: TramiteCertificacionRepository,
    private readonly tramitePasoRepository: TramitePasoRepository,
    private readonly mapperService: MapperService,
    private readonly conexionesService: ConexionService,
    private TramiteMotorService1: TramiteMotorService1
  ) {
    super()
  }

  async obtenerTramitePaso(idTramitePaso: string, transaccion?: EntityManager) {
    const tramitePaso = await this.tramitePasoRepository.obtenerPasoPorId(
      idTramitePaso,
      transaccion
    )

    if (!tramitePaso) {
      throw new PreconditionFailedException('No se encontró el paso')
    }
    return tramitePaso
  }

  async obtenerInfoPasoErrorEntradaSalida(idTramitePaso: string) {
    const tramitePaso = await this.obtenerTramitePaso(idTramitePaso)
    const configuracion = tramitePaso.nodo.configuracion
    const nodo = tramitePaso.nodo

    const nodosSiguientes = await this.conexionesService.obtenerNodosDestino(
      tramitePaso.nodo.id
    )
    const infoTramitePaso =
      await this.mapperService.obtenerInformacionErrorTramitePaso(
        nodo,
        tramitePaso.id
      )
    const respuesta: TramitePasoInfo = {
      idTramitePaso: tramitePaso.id,
      estadoBandeja: tramitePaso.estadoBandeja,
      info: {
        entrada: infoTramitePaso.entrada,
        respuesta: infoTramitePaso.respuesta,
        nodosSiguientes: nodosSiguientes,
        estructuraSalida: infoTramitePaso.estructuraSalida?.estructura,
        respuestaSalida: infoTramitePaso.estructuraSalida?.json,
      },
      nombreNodo: tramitePaso.nodo.nombre,
      tipoNodo: tramitePaso.nodo.tipo,
      configuracion: {
        configuracionNodo: configuracion,
        ...(infoTramitePaso.configuracion
          ? { configuracionRecurso: infoTramitePaso.configuracion }
          : {}),
      },
    }
    return respuesta
  }

  async obtenerInfoTramiteCertificacion(
    idtramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const TramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorId(
        idtramiteCertificacion,
        transaccion
      )
    if (!TramiteCertificacion) {
      throw new NotFoundException('No existe el trámite certificación')
    }

    return TramiteCertificacion
  }

  async derivarTramiteANodoSiguiente(
    session: SesionDto,
    idtramiteCertificacion: string,
    datos: DerivarASiguientePasoDto
  ) {
    const { idTramitePasoActual, idNodoDestino } = datos
    const tramiteCertificacion = await this.obtenerInfoTramiteCertificacion(
      idtramiteCertificacion
    )
    //Invocamos al motor al evento derivar con el nodo destino proporcionado
    return await this.TramiteMotorService1.DerivarPaso(
      idTramitePasoActual,
      idNodoDestino,
      tramiteCertificacion,
      session
    )
  }

  async forzarTramitePaso(
    session: SesionDto,
    idTramitePaso: string,
    idtramiteCertificacion: string,
    body: ForzarPasoDto
  ) {
    const tramitePaso = await this.obtenerTramitePaso(idTramitePaso)
    const tramiteCertificacion = await this.obtenerInfoTramiteCertificacion(
      idtramiteCertificacion
    )
    const estructura =
      await this.mapperService.obtenerInformacionErrorTramitePaso(
        tramitePaso.nodo,
        tramitePaso.id
      )

    const errores = validarBodyConStructura(
      estructura.estructuraSalida?.estructura,
      body.body
    )
    if (errores.length > 0) {
      throw new PreconditionFailedException(
        `errores en formato de respuesta : ${errores.toString()}`
      )
    }
    return this.TramiteMotorService1.forzarPaso(
      tramitePaso,
      tramiteCertificacion,
      body.body,
      session
    )
  }
}
