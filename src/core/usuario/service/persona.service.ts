import { BaseService } from '@/common/base'
import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { PersonaRepository } from '../repository/persona.repository'
import { PersonaDto } from '../dto/persona.dto'
import { Messages } from '@/common/constants/response-messages'
import { EntityManager } from 'typeorm'

@Injectable()
export class PersonaService extends BaseService {
  constructor(
    @Inject(PersonaRepository)
    private personaRepositorio: PersonaRepository
  ) {
    super()
  }

  async buscarPersonaPorCI(persona: PersonaDto) {
    return await this.personaRepositorio.buscarPersonaPorCI(persona)
  }

  async buscarPersonaId(idPersona: string, transaccion?: EntityManager) {
    const persona = await this.personaRepositorio.buscarPersonaId(
      idPersona,
      transaccion
    )
    if (!persona) throw new NotFoundException(Messages.NOT_FOUND_PERSON)
    return persona
  }
}
