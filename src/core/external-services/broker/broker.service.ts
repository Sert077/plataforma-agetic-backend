import { AmqpConnection } from '@golevelup/nestjs-rabbitmq'
import { Injectable } from '@nestjs/common'

import { BaseService } from '../../../common/base/base-service'
import { RouterDto } from './dto/router.dto'
import { Broker } from './interfaces/broker.interface'
import { ExternalServiceException } from '@/common/exceptions/external-service.exception'

@Injectable()
export class RabbitMQService extends BaseService implements Broker {
  constructor(private readonly client: AmqpConnection) {
    super()
  }

  async publish(router: RouterDto, message: any): Promise<void> {
    this.logger.info('Enviando a queue ->', message)
    try {
      await this.client.publish(router.exchange, router.key, message)
    } catch (error) {
      this.logger.error('Error publicando el mensaje en la cola:', error)
      throw new Error(`Error publicando el mensaje: ${error.message}`)
    }
  }

  async registerQueue(router: RouterDto) {
    try {
      await this.client.managedChannel.assertQueue(router.queue).then(() => {
        this.client.managedChannel
          .bindQueue(router.queue, router.exchange, router.key)
          .catch(() => {})
      })
      return router
    } catch (e) {
      return null
    }
  }

  async request(router: RouterDto, message: any) {
    this.logger.info(
      `[publish] publicando request ${router.exchange} ${router.key}`
    )
    try {
      const resultado = await this.client.request({
        exchange: router.exchange,
        routingKey: router.key,
        expiration: Number(process.env.RABBITMQ_TIMEOUT ?? 3000),
        payload: {
          ...message,
        },
        timeout: Number(process.env.RABBITMQ_TIMEOUT ?? 3000),
      })
      return resultado
    } catch (error) {
      this.logger.error('[publish]', error)
      throw new ExternalServiceException('RABBITMQ:REQUEST', error)
    }
  }
}
