import StateMachine from 'javascript-state-machine'
import { Transiciones } from '../constants/constants'
import { Transicionable } from '../interfaces/transicionable.interface'
import { ForbiddenException } from '@nestjs/common'
import { TramiteEstado } from '@/application/tramite/constants'

export class MaquinaTramite implements Transicionable {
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
          from: TramiteEstado.INACTIVO,
          to: TramiteEstado.PUBLICADO,
        },
        {
          name: Transiciones.DESPUBLICAR,
          from: TramiteEstado.PUBLICADO,
          to: TramiteEstado.INACTIVO,
        },
        {
          name: Transiciones.BORRAR,
          from: TramiteEstado.INACTIVO,
          to: TramiteEstado.BORRADO,
        },
        {
          name: Transiciones.HOMOLOGAR,
          from: TramiteEstado.INACTIVO,
          to: TramiteEstado.INACTIVO,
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
