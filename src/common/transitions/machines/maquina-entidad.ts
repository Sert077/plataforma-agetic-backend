import { ForbiddenException } from '@nestjs/common'
import { Transicionable } from '../interfaces/transicionable.interface'
import StateMachine from 'javascript-state-machine'
import { Transiciones } from '../constants/constants'
import { EntidadEstado } from '@/application/entidad/constants'

export class MaquinaEntidad implements Transicionable {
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
          name: Transiciones.INACTIVAR,
          from: EntidadEstado.ACTIVO,
          to: EntidadEstado.INACTIVO,
        },
        {
          name: Transiciones.ACTIVAR,
          from: EntidadEstado.INACTIVO,
          to: EntidadEstado.ACTIVO,
        },
        {
          name: Transiciones.BORRAR,
          from: EntidadEstado.INACTIVO,
          to: EntidadEstado.BORRADO,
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
