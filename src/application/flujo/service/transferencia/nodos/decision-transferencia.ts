import {
  RecursoDto,
  Referencias,
} from '@/application/flujo/dto/tranferencia.dto'
import { Injectable } from '@nestjs/common'
import { NodoTransferencia } from '../../interfaces/nodo-transferencia.interface'
import { NodoDto } from '@/application/flujo/dto/nodo.dto'

@Injectable()
export class DecisionTransferencia implements NodoTransferencia {
  constructor() {}
  async obtenerRecursos(): Promise<RecursoDto[]> {
    return await Promise.resolve([])
  }

  actualizarReferencias(nodo: NodoDto, referencias: Referencias): NodoDto {
    const compuertasActualizadas =
      nodo.configuracion?.compuertas?.map((compuerta) => ({
        idNodo: referencias[compuerta.idNodo],
        expresion: compuerta.expresion,
      })) || []

    return {
      ...nodo,
      configuracion: {
        ...nodo.configuracion,
        compuertas: compuertasActualizadas,
      },
    }
  }
}
