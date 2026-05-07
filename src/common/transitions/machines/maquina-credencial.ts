import StateMachine from 'javascript-state-machine'
import { Transiciones } from '../constants/constants'
import { CredencialEstado } from '@/application/entidad/constants'
import { Transicionable } from '../interfaces/transicionable.interface'
import { ForbiddenException } from '@nestjs/common'

export class MaquinaCredencial implements Transicionable {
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
          from: CredencialEstado.INACTIVO,
          to: CredencialEstado.PUBLICADO,
        },
        {
          name: Transiciones.DESPUBLICAR,
          from: CredencialEstado.PUBLICADO,
          to: CredencialEstado.INACTIVO,
        },
        {
          name: Transiciones.BORRAR,
          from: CredencialEstado.INACTIVO,
          to: CredencialEstado.BORRADO,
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
