import { NodoDto } from '../../dto/nodo.dto'
import { RecursoDto, Referencias } from '../../dto/tranferencia.dto'
import { Nodo } from '../../entity/nodo.entity'

export interface NodoTransferencia {
  obtenerRecursos(nodo: Nodo, idEntidad?: string): Promise<RecursoDto[]>
  actualizarReferencias(nodo: NodoDto, referencias: Referencias): NodoDto
}
