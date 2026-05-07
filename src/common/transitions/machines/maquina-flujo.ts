import StateMachine from 'javascript-state-machine'
import { Transiciones } from '../constants/constants'
import { FlujoEstado } from '@/application/flujo/constant'
import { Transicionable } from '../interfaces/transicionable.interface'
import { ForbiddenException } from '@nestjs/common'

export class MaquinaFlujo implements Transicionable {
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
          from: FlujoEstado.INACTIVO,
          to: FlujoEstado.PUBLICADO,
        },
        {
          name: Transiciones.PUBLICAR,
          from: FlujoEstado.DESPUBLICADO,
          to: FlujoEstado.PUBLICADO,
        },
        {
          name: Transiciones.DESPUBLICAR,
          from: FlujoEstado.PUBLICADO,
          to: FlujoEstado.DESPUBLICADO,
        },
        {
          name: Transiciones.BORRAR,
          from: FlujoEstado.INACTIVO,
          to: FlujoEstado.BORRADO,
        },
        {
          name: Transiciones.CLONAR,
          from: FlujoEstado.DESPUBLICADO,
          to: FlujoEstado.DESPUBLICADO,
        },
        {
          name: Transiciones.CLONAR,
          from: FlujoEstado.INACTIVO,
          to: FlujoEstado.INACTIVO,
        },
        {
          name: Transiciones.CLONAR,
          from: FlujoEstado.PUBLICADO,
          to: FlujoEstado.PUBLICADO,
        },
        {
          name: Transiciones.VERSIONAR,
          from: FlujoEstado.DESPUBLICADO,
          to: FlujoEstado.DESPUBLICADO,
        },
        {
          name: Transiciones.VERSIONAR,
          from: FlujoEstado.PUBLICADO,
          to: FlujoEstado.PUBLICADO,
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
