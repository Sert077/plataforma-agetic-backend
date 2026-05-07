import { ForbiddenException } from '@nestjs/common'
import { Transicionable } from '../interfaces/transicionable.interface'
import StateMachine from 'javascript-state-machine'
import { Transiciones } from '../constants/constants'
import { PeticionEstado } from '@/application/entidad/constants'

export class MaquinaPeticion implements Transicionable {
  private estado: string

  constructor(estadoInicial: string) {
    this.estado = estadoInicial
  }

  getEstadoActual(): string {
    return this.estado
  }

  crearMaquinaEstados(): StateMachine {
    return new StateMachine({
      init: this.estado,
      transitions: [
        {
          name: Transiciones.PUBLICAR,
          from: PeticionEstado.INACTIVO,
          to: PeticionEstado.PUBLICADO,
        },
        {
          name: Transiciones.DESPUBLICAR,
          from: PeticionEstado.PUBLICADO,
          to: PeticionEstado.INACTIVO,
        },
        {
          name: Transiciones.BORRAR,
          from: PeticionEstado.INACTIVO,
          to: PeticionEstado.BORRADO,
        },
      ],
      methods: {
        onInvalidTransition: (transicion: string, from: string, to: string) => {
          throw new ForbiddenException(
            `No se puede cambiar el estado ${from} a ${to} mediante ${transicion}`
          )
        },
      },
    })
  }
}
