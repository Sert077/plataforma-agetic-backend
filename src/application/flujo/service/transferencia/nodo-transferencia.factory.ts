import { TipoNodo } from '@/application/tramite/service/mapper/data-mapper.factory'
import { Injectable } from '@nestjs/common'
import { NodoTransferencia } from '../interfaces/nodo-transferencia.interface'
import { FormularioTransferencia } from './nodos/formulario-transferencia'
import { IopTransferencia } from './nodos/iop-transferencia'
import { PpeTransferencia } from './nodos/ppe-transferencia'
import { CertificadoTransferencia } from './nodos/certificado-transferencia'
import { DecisionTransferencia } from './nodos/decision-transferencia'
import { IopCifradoTransferencia } from './nodos/iop-cifrado-transferencia'
import { DerivadorTransferencia } from './nodos/derivador-transferencia'

type TipoNodoTransferencia =
  | 'formulario'
  | 'iop'
  | 'iop_cifrado'
  | 'certificado'
  | 'ppe'
  | 'decision'
  | 'derivador'

@Injectable()
export class NodoTransferenciaFactory {
  private readonly nodoTransferencias: Record<
    TipoNodoTransferencia,
    NodoTransferencia
  >

  constructor(
    private readonly formularioTransferencia: FormularioTransferencia,
    private readonly certificadoTransferencia: CertificadoTransferencia,
    private readonly iopTransferencia: IopTransferencia,
    private readonly iopCifradoTransferencia: IopCifradoTransferencia,
    private readonly ppeTransferencia: PpeTransferencia,
    private readonly decisionTransferencia: DecisionTransferencia,
    private readonly derivadorTransferencia: DerivadorTransferencia
  ) {
    this.nodoTransferencias = {
      formulario: this.formularioTransferencia,
      certificado: this.certificadoTransferencia,
      iop: this.iopTransferencia,
      iop_cifrado: this.iopCifradoTransferencia,
      ppe: this.ppeTransferencia,
      decision: this.decisionTransferencia,
      derivador: this.derivadorTransferencia,
    }
  }

  obtenerNodoTransferencia(tipo: TipoNodo): NodoTransferencia {
    const nodoTransferencia = this.nodoTransferencias[tipo]
    if (!nodoTransferencia) {
      throw new Error(
        `Nodo Transferencia para tipo '${tipo}' no esta registrado. Cree y registre un Nodo Transferencia en NodoTransferenciaFactory.`
      )
    }
    return nodoTransferencia
  }
}
