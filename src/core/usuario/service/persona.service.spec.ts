import { Test, TestingModule } from '@nestjs/testing'
import { PersonaService } from './persona.service'
import { TextService } from '@/common/lib/text.service'
import { PersonaRepository } from '../repository/persona.repository'
import { NotFoundException } from '@nestjs/common'

const persona = {
  id: TextService.generateUuid(),
  nroDocumento: '12345678',
  nombres: 'JUAN',
  primerApellido: 'PEREZ',
  segundoApellido: 'PEREZ',
}

describe('PersonaService', () => {
  let service: PersonaService

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        {
          provide: PersonaRepository,
          useValue: {
            buscarPersonaPorCI: jest.fn().mockResolvedValue(persona),
            buscarPersonaId: jest
              .fn()
              .mockResolvedValueOnce(persona)
              .mockResolvedValueOnce(null),
          },
        },
      ],
    }).compile()

    service = module.get<PersonaService>(PersonaService)
  })

  describe('buscarPersonaPorCI', () => {
    it('Debería buscar persona por CI', async () => {
      const result = await service.buscarPersonaPorCI(persona)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('nroDocumento')
      expect(result).toHaveProperty('nombres')
      expect(result).toHaveProperty('primerApellido')
      expect(result).toHaveProperty('segundoApellido')
    })
  })

  describe('buscarPersonaId', () => {
    it('Debería buscar persona por id', async () => {
      const idPersona = persona.id
      const result = await service.buscarPersonaId(idPersona)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('nroDocumento')
      expect(result).toHaveProperty('nombres')
      expect(result).toHaveProperty('primerApellido')
      expect(result).toHaveProperty('segundoApellido')
      expect(result.id).toBe(idPersona)
    })

    it('Debería lanzar error si no se encuentra la persona', async () => {
      const idPersona = TextService.generateUuid()

      await expect(service.buscarPersonaId(idPersona)).rejects.toThrow(
        NotFoundException
      )
    })
  })
})
