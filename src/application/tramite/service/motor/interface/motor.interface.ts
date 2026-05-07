import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { SesionDto } from '@/common/dto/sesion.dto'
import { EntityManager } from 'typeorm'

export interface MetadataDto {
  idTramiteCertificacion: string
  idUsuarioSolicitante: string
  idTramitePaso: string
  nodo: Nodo
}

export interface NodoMotor {
  crearTramitePaso(
    idNodo: string,
    idTramiteCertificacion: string,
    transaccion?: EntityManager,
    esReintento?: boolean,
    idPasoPisado?: string
  ): Promise<TramitePaso>

  ejecutarNodo(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion: EntityManager,
    idTramitePasoProcesado?: string
  ): Promise<boolean>

  ejecutarNodoTest(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion: EntityManager,
    idTramitePasoProcesado?: string
  ): Promise<boolean>

  obtenerIdNodoSiguiente(
    conexiones: Conexion[],
    metadata?: MetadataDto,
    transaccion?: EntityManager
  ): Promise<string>

  forzarEjecucion(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: any,
    session: SesionDto,
    transaccion?: EntityManager
  ): Promise<boolean>
}
