import { EntityManager } from 'typeorm'
import { Nodo } from '../entity/nodo.entity'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'

export interface NodoStrategy {
  crear(
    idFlujo: string,
    nodoDto: any,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  )
  actualizar(
    idNodo: string,
    actualizarNodoDto: any,
    session: SesionEntidadDto,
    transaccion?: EntityManager
  )
  obtenerNodo(nodo: Nodo, idEntidad: string, transaccion?: EntityManager)
  obtenerNodoSinRecurso(
    nodo: Nodo,
    idEntidad: string,
    transaccion?: EntityManager
  )
  validar(actualizarNodoDto: any, session?: SesionEntidadDto)
}
