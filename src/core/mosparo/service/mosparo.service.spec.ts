import { Test, TestingModule } from '@nestjs/testing'
import { PreconditionFailedException } from '@nestjs/common'
import { MosparoService } from './mosparo.service'
import { Client } from '@mosparo/api-client'

const mockVerifySubmission = jest.fn()

describe('MosparoService', () => {
  let service: MosparoService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MosparoService],
    }).compile()

    service = module.get<MosparoService>(MosparoService)
    jest.clearAllMocks()
  })

  describe('mosparo', () => {
    it('debe retornar true si data es null', async () => {
      const result = await service.mosparo(null)
      expect(result).toBe(true)
    })

    it('debe retornar true si verifySubmission devuelve válido', async () => {
      jest
        .spyOn(Client.prototype, 'verifySubmission')
        .mockImplementation(mockVerifySubmission)
      mockVerifySubmission.mockResolvedValueOnce({
        isSubmittable: true,
        valid: true,
      })

      const result = await service.mosparo({
        _mosparo_submitToken: 'st',
        _mosparo_validationToken: 'vt',
      })
      expect(result).toBe(true)
      expect(mockVerifySubmission).toHaveBeenCalledWith(
        {
          _mosparo_submitToken: 'st',
          _mosparo_validationToken: 'vt',
        },
        'st',
        'vt'
      )
    })

    it('debe lanzar PreconditionFailedException si verifySubmission devuelve inválido', async () => {
      mockVerifySubmission.mockResolvedValue({
        isSubmittable: false,
        valid: false,
      })

      await expect(
        service.mosparo({
          _mosparo_submitToken: 'st',
          _mosparo_validationToken: 'vt',
        })
      ).rejects.toBeInstanceOf(PreconditionFailedException)
    })

    it('debe lanzar PreconditionFailedException si verifySubmission lanza error', async () => {
      mockVerifySubmission.mockRejectedValue(new Error('falló'))

      await expect(
        service.mosparo({
          _mosparo_submitToken: 'st',
          _mosparo_validationToken: 'vt',
        })
      ).rejects.toBeInstanceOf(PreconditionFailedException)
    })
  })
})
