import { Test, TestingModule } from '@nestjs/testing'
import { PpeTransferencia } from './ppe-transferencia'

describe('PpeTransferencia', () => {
  let service: PpeTransferencia

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PpeTransferencia],
    }).compile()

    service = module.get<PpeTransferencia>(PpeTransferencia)
  })

  describe('obtenerRecursos', () => {
    it('Debería retornar un array vacio, ppe no tiene recursos', async () => {
      const result = await service.obtenerRecursos()

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual(expect.arrayContaining([]))
    })
  })

  describe('actualizarReferencias', () => {
    it('debería actualizar las referencias del nodo', () => {
      const nodo = {
        id: 'n1',
        configuracion: {
          credencialPpe: 'credencialPpe',
          credencialPpte: 'credencialPpte',
        },
      } as any

      const result = service.actualizarReferencias(nodo)

      expect(result).toBeDefined()
      expect(result.configuracion.credencialPpe).toBe('')
      expect(result.configuracion.credencialPpte).toBe('')
    })
  })
})
