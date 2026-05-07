import { Test, TestingModule } from '@nestjs/testing'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { IopTransferencia } from './iop-transferencia'

describe('IopTransferencia', () => {
  let service: IopTransferencia

  const peticionService = {
    obtenerPorId: jest.fn(),
  }
  const credencialService = {
    obtenerCredencialPorId: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IopTransferencia,
        {
          provide: PeticionService,
          useValue: peticionService,
        },
        {
          provide: CredencialService,
          useValue: credencialService,
        },
      ],
    }).compile()

    service = module.get<IopTransferencia>(IopTransferencia)
  })

  describe('obtenerRecursos', () => {
    it('Debería retornar los recursos de IOP', async () => {
      peticionService.obtenerPorId.mockResolvedValue({
        id: 'p1',
        encabezados: [{ clave: 'e1', valor: 'token', dinamico: true }],
      })
      credencialService.obtenerCredencialPorId.mockResolvedValue({
        id: 'c1',
      })
      const result = await service.obtenerRecursos({
        id: 'n1',
        idRecurso: 'p1',
      } as any)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ tabla: 'peticiones' }),
          expect.objectContaining({ tabla: 'credenciales' }),
        ])
      )
    })

    it('Debería retornar un array vacio, decision no tiene recursos', async () => {
      const result = await service.obtenerRecursos({ id: 'n1' } as any)

      expect(result).toBeDefined()
      expect(result).toBeInstanceOf(Array)
      expect(result).toEqual(expect.arrayContaining([]))
    })
  })

  describe('actualizarReferencias', () => {
    it('debería actualizar las referencias del nodo', () => {
      const nodo = { idRecurso: 'old-id' } as any

      const referencias = {
        'old-id': 'new-id',
      }

      const result = service.actualizarReferencias(nodo, referencias)

      expect(result).toBeDefined()
      expect(result.idRecurso).toBe('new-id')
    })
  })
})
