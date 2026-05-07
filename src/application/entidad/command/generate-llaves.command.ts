import { VaultService } from '@/core/external-services/vault/vault.service'
import { LoggerService } from '@/core/logger'
import { Command, CommandRunner } from 'nest-commander'

@Command({
  name: 'test-llave',
  description: 'Creación de llaves de entidad',
})
export class TestLlaveCommand extends CommandRunner {
  protected logger = LoggerService.getInstance()

  constructor(private readonly vaultService: VaultService) {
    super()
  }

  async run(): Promise<void> {
    try {
      const entidad = '7c7f60b2-8636-4aea-a9eb-4588dfe51f05'

      const secreto = await this.vaultService.crearSecretoEntidad(entidad)

      this.logger.info(`secreto entidad: ${secreto}`)
    } catch (error) {
      this.logger.info({ error })
    }
  }
}
