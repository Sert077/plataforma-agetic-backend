import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { Client } from '@mosparo/api-client'
import { BaseService } from '@/common/base'

@Injectable()
export class MosparoService extends BaseService {
  constructor() {
    super()
  }

  async mosparo(data: any) {
    if (!data) {
      return true
    }
    try {
      const client = new Client(
        `${process.env.MOSPARO_HOST}`,
        `${process.env.MOSPARO_PUBLICKEY}`,
        `${process.env.MOSPARO_PRIVATEKEY}`,
        {}
      )
      const mosparoSubmitToken = data._mosparo_submitToken
      const mosparoValidationToken = data._mosparo_validationToken

      const verificationResult = await client.verifySubmission(
        data,
        mosparoSubmitToken,
        mosparoValidationToken
      )
      this.logger.info(
        `[Respuesta Mosparo]: ${JSON.stringify(verificationResult)}`
      )
      if (verificationResult.isSubmittable && verificationResult.valid) {
        return verificationResult.valid
      }
      throw new PreconditionFailedException(
        `Existió problemas al verificar con mosparo`
      )
    } catch (error) {
      throw new PreconditionFailedException(
        `Ocurrió un problema al momento de consultar mosparo ${error}`
      )
    }
  }
}
