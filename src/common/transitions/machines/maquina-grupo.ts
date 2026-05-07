import StateMachine from 'javascript-state-machine'
import { Transiciones } from '../constants/constants'
import { Transicionable } from '../interfaces/transicionable.interface'
import { ForbiddenException } from '@nestjs/common'
import { GrupoEstado } from '@/application/flujo/constant'

export class MaquinaGrupo implements Transicionable {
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
          from: GrupoEstado.INACTIVO,
          to: GrupoEstado.PUBLICADO,
        },
        {
          name: Transiciones.DESPUBLICAR,
          from: GrupoEstado.PUBLICADO,
          to: GrupoEstado.INACTIVO,
        },
        {
          name: Transiciones.BORRAR,
          from: GrupoEstado.INACTIVO,
          to: GrupoEstado.BORRADO,
        },
        {
          name: Transiciones.ASIGNAR || Transiciones.DESASIGNAR,
          from: GrupoEstado.PUBLICADO,
          to: GrupoEstado.PUBLICADO,
        },
        {
          name: Transiciones.ASIGNAR || Transiciones.DESASIGNAR,
          from: GrupoEstado.INACTIVO,
          to: GrupoEstado.INACTIVO,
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
