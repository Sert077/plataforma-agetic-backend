import { Injectable } from '@nestjs/common'
import { TransicionService } from '../class/transicion.class'
import { EstadoCertificado } from '@/application/tramite/constants'
import { TramiteCertificadoService } from './tramite-certificado.service'
import { Conexion } from '@/application/flujo/entity/conexion.entity'

@Injectable()
export class TransicionCertificadoService extends TransicionService {
  constructor(
    private readonly tramiteCertificadoService: TramiteCertificadoService
  ) {
    super({
      tipo: 'certificado',
      estadoInicial: EstadoCertificado.CERTIFICADO_GENERADO,
      estadosAvance: [EstadoCertificado.CERTIFICACION_EXITOSA],
      estados: {
        CERTIFICADO_GENERADO: {
          reclamar: {
            accion: 'onReclamar',
            estadoSiguiente: EstadoCertificado.PARA_FIRMA,
          },
        },
        PARA_FIRMA: {
          firmar: {
            accion: 'onFirmar',
            estadoSiguiente: EstadoCertificado.CERTIFICACION_EXITOSA,
          },
        },
      },
      acciones: {
        onReclamar: tramiteCertificadoService.reclamarCertificado.bind(
          tramiteCertificadoService
        ),
        onFirmar: tramiteCertificadoService.firmarCertificado.bind(
          tramiteCertificadoService
        ),
      },
      obtenerIdNodoSiguiente: (conexiones: Conexion[]) => conexiones[0].destino,
    })
  }
}
