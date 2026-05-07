import StateMachine from 'javascript-state-machine'

export interface Transicionable {
  crearMaquinaEstados(): StateMachine
  getEstadoActual(): string
}
