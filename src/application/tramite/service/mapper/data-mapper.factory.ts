import { Injectable } from '@nestjs/common'
import { DataMapper } from '../interfaces/data-mapper.interface'
import { CertificadoMapper } from './strategies/certificado-mapper'
import { DecisionMapper } from './strategies/decision-mapper'
import { FormularioMapper } from './strategies/formulario-mapper'
import { IopMapper } from './strategies/iop-mapper'
import { MensajeriaMapper } from './strategies/mensajeria-mapper'
import { PPEMapper } from './strategies/ppe-mapper'
import { TareaMapper } from './strategies/tarea-mapper'
import { DerivadorMapper } from './strategies/derivador-mapper'
import { IopCifradoMapper } from './strategies/iop-cifrado-mapper'

export type TipoNodo =
  | 'formulario'
  | 'iop'
  | 'decision'
  | 'mensajeria'
  | 'certificado'
  | 'ppe'
  | 'tarea'
  | 'derivador'
  | 'iop_cifrado'

@Injectable()
export class DataMapperFactory {
  private readonly dataMappers: Record<TipoNodo, DataMapper>

  constructor(
    private readonly formularioMapper: FormularioMapper,
    private readonly iopMapper: IopMapper,
    private readonly decisionMapper: DecisionMapper,
    private readonly mensajeriaMapper: MensajeriaMapper,
    private readonly certificadoMapper: CertificadoMapper,
    private readonly ppeMapper: PPEMapper,
    private readonly tareaMapper: TareaMapper,
    private readonly derivadorMapper: DerivadorMapper,
    private readonly iopCifradoMapper: IopCifradoMapper
  ) {
    this.dataMappers = {
      formulario: this.formularioMapper,
      iop: this.iopMapper,
      decision: this.decisionMapper,
      mensajeria: this.mensajeriaMapper,
      certificado: this.certificadoMapper,
      ppe: this.ppeMapper,
      tarea: this.tareaMapper,
      derivador: this.derivadorMapper,
      iop_cifrado: this.iopCifradoMapper,
    }
  }

  obtenerDataMapper(tipo: TipoNodo): DataMapper {
    const mapper = this.dataMappers[tipo]
    if (!mapper) {
      throw new Error(
        `DataMapper para tipo '${tipo}' no esta registrado. Cree y registre un dataMapper en DataMapperFactory.`
      )
    }
    return mapper
  }
}
