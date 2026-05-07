import { Test, TestingModule } from '@nestjs/testing'
import { DerivadorTransferencia } from './derivador-transferencia'

describe('DerivadorTransferencia', () => {
  let service: DerivadorTransferencia

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DerivadorTransferencia],
    }).compile()

    service = module.get<DerivadorTransferencia>(DerivadorTransferencia)
  })

  describe('obtenerRecursos', () => {
    it('Debería retornar un array vacio, derivador no tiene recursos', async () => {
      const result = await service.obtenerRecursos()

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual(expect.arrayContaining([]))
    })
  })

  describe('actualizarReferencias', () => {
    it('debería actualizar las agencias a vacías', () => {
      const nodo = {
        configuracion: {
          rutas: [{ idAgencias: ['id1', 'id2'], expresion: 'a > 5' }],
        },
      } as any

      const result = service.actualizarReferencias(nodo)

      expect(result).toBeDefined()
      expect(result.configuracion.rutas[0].idAgencias).toEqual([])
    })
  })
})
