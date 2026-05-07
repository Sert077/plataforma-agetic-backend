import { CertificacionPasoStrategy } from './certificado-motor.strategy'
import { DecisionPasoStrategy } from './decision-motor.strategy'
import { FormularioPasoStrategy } from './formulario-motor.strategy'
import { IOPPasoStrategy } from './iop-motor.strategy'
import { MensajeriaPasoStrategy } from './mensajeria-motor.strategy'
import { PagoPasoStrategy } from './pago-motor.strategy'
import { NodoMotor } from '../interface/motor.interface'
import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { TipoNodo } from '../../mapper/data-mapper.factory'
import { FinPasoStrategy } from './fin-motor.strategy'
import { InicioPasoStrategy } from './inicio-motor.strategy'
import { TareaPasoStrategy } from './tarea-motor.strategy'
import { DerivadorPasoStrategy } from './derivador-motor.strategy'
import { IOPCifradoPasoStrategy } from './iop-cifrado-motor.strategy'

export type NodosStrategy = TipoNodo | 'fin' | 'inicio'
@Injectable()
export class MotorFactory {
  private motorStrategys: Record<NodosStrategy, NodoMotor>
  constructor(
    private certificacionPasoStrategy: CertificacionPasoStrategy,
    private decisionPasoStrategy: DecisionPasoStrategy,
    private formularioPasoStrategy: FormularioPasoStrategy,
    private iopPasoStrategy: IOPPasoStrategy,
    private pagoPasoStrategy: PagoPasoStrategy,
    private finPasoStrategy: FinPasoStrategy,
    private inicioPasoStrategy: InicioPasoStrategy,
    private mensajeriaPasoStrategy: MensajeriaPasoStrategy,
    private tareaPasoStrategy: TareaPasoStrategy,
    private derivadorPasoStrategy: DerivadorPasoStrategy,
    private iopCifradoPasoStrategy: IOPCifradoPasoStrategy
  ) {
    this.motorStrategys = {
      certificado: this.certificacionPasoStrategy,
      decision: this.decisionPasoStrategy,
      formulario: this.formularioPasoStrategy,
      iop: this.iopPasoStrategy,
      mensajeria: this.mensajeriaPasoStrategy,
      ppe: this.pagoPasoStrategy,
      fin: this.finPasoStrategy,
      inicio: this.inicioPasoStrategy,
      tarea: this.tareaPasoStrategy,
      derivador: this.derivadorPasoStrategy,
      iop_cifrado: this.iopCifradoPasoStrategy,
    }
  }

  obtenerEstrategiaMotor(tipo: string): NodoMotor {
    const estrategia = this.motorStrategys[tipo]
    if (!estrategia) {
      throw new PreconditionFailedException(
        `No existe estrategia para el nodo ${tipo}`
      )
    }
    return estrategia
  }
}
