import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { EntityManager } from 'typeorm'
import {
  CertificadoEntradaType,
  DecisionEntradaType,
  DerivadorEntradaType,
  FormularioEntradaType,
  IopEntradaType,
  MensajeriaEntradaType,
  PPEEntradaType,
  TareaEntradaType,
} from '../mapper/types/entradaNodos'
import { TramitePaso } from '../../entity/tramite-paso.entity'

export interface DataMapper {
  /**
   * Obtiene los códigos de nodos anteriores a las cuales se hace referencia en las configuraciones de mapeo .
   * @param nodo Nodo actual del cual se extraen los códigos desde las configuraciones.
   * @returns Lista de códigos sin repetición.
   */
  obtenerCodigosOrigenes(nodo: Nodo): string[]

  /**
   * Mapea y obtiene los datos de entrada para un nodo.
   * @param nodo Nodo actual.
   * @param datosOrigenes Datos de nodos anteriores.
   * @returns Datos de entrada para el nodo actual, de acuerdo al tipo de nodo.
   */
  obtenerDatosEntrada(
    nodo: Nodo,
    datosOrigenes: any,
    transaccion?: EntityManager
  ): Promise<
    | FormularioEntradaType
    | CertificadoEntradaType
    | MensajeriaEntradaType
    | PPEEntradaType
    | IopEntradaType
    | DecisionEntradaType
    | DerivadorEntradaType
    | TareaEntradaType
  >

  /**
   * Obtiene los datos de salida que genera un nodo.
   * @param idPaso Identificador del tramite paso.
   * @param transaccion (Opcional) Instancia del EntityManager para la transacción.
   * @returns Una promesa que resuelve en los datos de salida asociados al tramite paso.
   */
  obtenerDatosSalida(idPaso: string, transaccion?: EntityManager): Promise<any>

  obtenerRespuestaError(
    idPaso: string,
    transaccion?: EntityManager
  ): Promise<{ entrada: any; salida: any }>

  obtenerEstructuraSalida(
    idPaso: TramitePaso,
    nodo: Nodo,
    transaccion?: EntityManager
  ): Promise<
    | {
        estructura: { [key: string]: any }
        json: { [key: string]: any }
      }
    | null
    | undefined
  >

  obtenerConfiguracionRecurso(
    nodo: Nodo,
    transaccion?: EntityManager
  ): Promise<{ [key: string]: any } | null | undefined>
}
