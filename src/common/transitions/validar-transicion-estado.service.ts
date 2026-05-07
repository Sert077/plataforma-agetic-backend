import { Injectable, ForbiddenException } from '@nestjs/common'
import { Transicionable } from './interfaces/transicionable.interface'
import StateMachine from 'javascript-state-machine'

@Injectable()
export class TransicionEstadoService {
  static crearMaquinaTransiciones(entidad: Transicionable): StateMachine {
    return entidad.crearMaquinaEstados()
  }

  // Método que verifica si una transición es válida
  static validarTransicion(
    entidad: Transicionable,
    transicion: string
  ): string {
    const maquina = this.crearMaquinaTransiciones(entidad)

    if (maquina.can(transicion)) {
      maquina[transicion]()
      return maquina.state
    } else {
      throw new ForbiddenException(
        `La transición ${transicion} no es válida desde el estado: ${entidad.getEstadoActual()}`
      )
    }
  }
}
