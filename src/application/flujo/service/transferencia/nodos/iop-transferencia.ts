import { CredencialService } from '@/application/entidad/service/credencial.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import {
  RecursoDto,
  Referencias,
} from '@/application/flujo/dto/tranferencia.dto'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { mapearCredencial } from '@/application/flujo/mapper/credencial.mapper'
import { Injectable } from '@nestjs/common'
import { NodoTransferencia } from '../../interfaces/nodo-transferencia.interface'
import { NodoDto } from '@/application/flujo/dto/nodo.dto'

@Injectable()
export class IopTransferencia implements NodoTransferencia {
  constructor(
    private readonly peticionService: PeticionService,
    private readonly credencialService: CredencialService
  ) {}
  async obtenerRecursos(nodo: Nodo): Promise<RecursoDto[]> {
    const recursos: RecursoDto[] = []

    if (!nodo.idRecurso) {
      return recursos
    }

    const peticion = await this.peticionService.obtenerPorId(nodo.idRecurso)

    recursos.push({
      tabla: 'peticiones',
      datos: peticion,
    })

    const encabezadosDinamicos = peticion.encabezados.filter(
      (encabezado) => encabezado.dinamico
    )

    for (const encabezado of encabezadosDinamicos) {
      const idCredencial = encabezado.valor
      const credencial =
        await this.credencialService.obtenerCredencialPorId(idCredencial)

      recursos.push({
        tabla: 'credenciales',
        datos: mapearCredencial(credencial),
      })
    }

    return recursos
  }

  actualizarReferencias(nodo: NodoDto, referencias: Referencias): NodoDto {
    return {
      ...nodo,
      idRecurso: referencias[nodo.idRecurso!],
    }
  }
}
