import { RecursoDto } from '@/application/flujo/dto/tranferencia.dto'
import { Injectable } from '@nestjs/common'
import { NodoTransferencia } from '../../interfaces/nodo-transferencia.interface'
import { NodoDto } from '@/application/flujo/dto/nodo.dto'

@Injectable()
export class DerivadorTransferencia implements NodoTransferencia {
  constructor() {}
  async obtenerRecursos(): Promise<RecursoDto[]> {
    return await Promise.resolve([])
  }

  actualizarReferencias(nodo: NodoDto): NodoDto {
    const rutasActualizadas =
      nodo.configuracion?.rutas?.map((ruta) => ({
        expresion: ruta.expresion,
        idAgencias: [],
      })) || []

    return {
      ...nodo,
      configuracion: {
        ...nodo.configuracion,
        rutas: rutasActualizadas,
      },
    }
  }
}
