import { EstadoFormulario } from '@/application/entidad/constants'
import { Transiciones } from '../constants/constants'
import { Transicionable } from '../interfaces/transicionable.interface'
import StateMachine from 'javascript-state-machine'
import { ForbiddenException } from '@nestjs/common'

export class MaquinaFormulario implements Transicionable {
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
          from: EstadoFormulario.INACTIVO,
          to: EstadoFormulario.PUBLICADO,
        },
        {
          name: Transiciones.BORRAR,
          from: EstadoFormulario.INACTIVO,
          to: EstadoFormulario.BORRADO,
        },
        {
          name: Transiciones.DESPUBLICAR,
          from: EstadoFormulario.PUBLICADO,
          to: EstadoFormulario.DESPUBLICADO,
        },
        {
          name: Transiciones.PUBLICAR,
          from: EstadoFormulario.DESPUBLICADO,
          to: EstadoFormulario.PUBLICADO,
        },
        {
          name: Transiciones.CLONAR,
          from: EstadoFormulario.PUBLICADO,
          to: EstadoFormulario.INACTIVO,
        },
        {
          name: Transiciones.CLONAR,
          from: EstadoFormulario.DESPUBLICADO,
          to: EstadoFormulario.INACTIVO,
        },
        {
          name: Transiciones.CLONAR,
          from: EstadoFormulario.INACTIVO,
          to: EstadoFormulario.INACTIVO,
        },
        {
          name: Transiciones.VERSIONAR,
          from: EstadoFormulario.PUBLICADO,
          to: EstadoFormulario.INACTIVO,
        },
        {
          name: Transiciones.VERSIONAR,
          from: EstadoFormulario.DESPUBLICADO,
          to: EstadoFormulario.INACTIVO,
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
