import { Test, TestingModule } from '@nestjs/testing'
import { DecisionTransferencia } from './decision-transferencia'

describe('DecisionTransferencia', () => {
  let service: DecisionTransferencia

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DecisionTransferencia],
    }).compile()

    service = module.get<DecisionTransferencia>(DecisionTransferencia)
  })

  describe('obtenerRecursos', () => {
    it('Debería retornar un array vacio, decision no tiene recursos', async () => {
      const result = await service.obtenerRecursos()

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual(expect.arrayContaining([]))
    })
  })

  describe('actualizarReferencias', () => {
    it('debería actualizar las referencias del nodo', () => {
      const nodo = {
        configuracion: {
          compuertas: [{ idNodo: 'old-id', expresion: 'a > 5' }],
        },
      } as any

      const referencias = {
        'old-id': 'new-id',
      }

      const result = service.actualizarReferencias(nodo, referencias)

      expect(result).toBeDefined()
      expect(result.configuracion.compuertas[0].idNodo).toBe('new-id')
    })
  })
})
