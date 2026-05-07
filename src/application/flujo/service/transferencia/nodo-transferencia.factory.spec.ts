import { Test, TestingModule } from '@nestjs/testing'
import { NodoTransferenciaFactory } from './nodo-transferencia.factory'
import { FormularioTransferencia } from './nodos/formulario-transferencia'
import { IopTransferencia } from './nodos/iop-transferencia'
import { PpeTransferencia } from './nodos/ppe-transferencia'
import { CertificadoTransferencia } from './nodos/certificado-transferencia'
import { DecisionTransferencia } from './nodos/decision-transferencia'
import { IopCifradoTransferencia } from './nodos/iop-cifrado-transferencia'
import { DerivadorTransferencia } from './nodos/derivador-transferencia'

describe('NodoTransferenciaFactory', () => {
  let factory: NodoTransferenciaFactory

  const mockFormulario = { transferir: jest.fn() }
  const mockIop = { transferir: jest.fn() }
  const mockPpe = { transferir: jest.fn() }
  const mockCertificado = { transferir: jest.fn() }
  const mockDecision = { transferir: jest.fn() }
  const mockIopCifrado = { transferir: jest.fn() }
  const mockDerivador = { transferir: jest.fn() }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NodoTransferenciaFactory,
        { provide: FormularioTransferencia, useValue: mockFormulario },
        { provide: IopTransferencia, useValue: mockIop },
        { provide: PpeTransferencia, useValue: mockPpe },
        { provide: CertificadoTransferencia, useValue: mockCertificado },
        { provide: DecisionTransferencia, useValue: mockDecision },
        { provide: IopCifradoTransferencia, useValue: mockIopCifrado },
        { provide: DerivadorTransferencia, useValue: mockDerivador },
      ],
    }).compile()

    factory = module.get<NodoTransferenciaFactory>(NodoTransferenciaFactory)
  })

  it('debe devolver FormularioTransferencia cuando tipo es formulario', () => {
    const result = factory.obtenerNodoTransferencia('formulario')
    expect(result).toBe(mockFormulario)
  })

  it('debe devolver IopTransferencia cuando tipo es iop', () => {
    const result = factory.obtenerNodoTransferencia('iop')
    expect(result).toBe(mockIop)
  })

  it('debe devolver CertificadoTransferencia cuando tipo es certificado', () => {
    const result = factory.obtenerNodoTransferencia('certificado')
    expect(result).toBe(mockCertificado)
  })

  it('debe devolver DecisionTransferencia cuando tipo es decision', () => {
    const result = factory.obtenerNodoTransferencia('decision')
    expect(result).toBe(mockDecision)
  })

  it('debe devolver IopCifradoTransferencia cuando tipo es iop_cifrado', () => {
    const result = factory.obtenerNodoTransferencia('iop_cifrado')
    expect(result).toBe(mockIopCifrado)
  })

  it('debe devolver PpeTransferencia cuando tipo es ppe', () => {
    const result = factory.obtenerNodoTransferencia('ppe')
    expect(result).toBe(mockPpe)
  })

  it('debe devolver DerivadorTransferencia cuando tipo es derivador', () => {
    const result = factory.obtenerNodoTransferencia('derivador')
    expect(result).toBe(mockDerivador)
  })

  it('debe lanzar error si el tipo no está registrado', () => {
    expect(() =>
      factory.obtenerNodoTransferencia('desconocido' as any)
    ).toThrowError(
      "Nodo Transferencia para tipo 'desconocido' no esta registrado. Cree y registre un Nodo Transferencia en NodoTransferenciaFactory."
    )
  })
})
