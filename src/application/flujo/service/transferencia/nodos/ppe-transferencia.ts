import { RecursoDto } from '@/application/flujo/dto/tranferencia.dto'
import { Injectable } from '@nestjs/common'
import { NodoTransferencia } from '../../interfaces/nodo-transferencia.interface'
import { NodoDto } from '@/application/flujo/dto/nodo.dto'
import { EMPTY_STRING } from '@/common/constants'

@Injectable()
export class PpeTransferencia implements NodoTransferencia {
  constructor() {}
  obtenerRecursos(): Promise<RecursoDto[]> {
    const recursos: RecursoDto[] = []
    return Promise.resolve(recursos)
  }

  actualizarReferencias(nodo: NodoDto): NodoDto {
    return {
      ...nodo,
      configuracion: {
        ...nodo.configuracion,
        credencialPpe: EMPTY_STRING,
        credencialPpte: EMPTY_STRING,
      },
    }
  }
}
