import { AmqpConnection } from '@golevelup/nestjs-rabbitmq'
import { ExternalServiceException } from '@/common/exceptions/external-service.exception'
import { RabbitMQService } from './broker.service'

describe('RabbitMQService', () => {
  let service: RabbitMQService
  let client: jest.Mocked<AmqpConnection>

  const router = {
    exchange: 'test-exchange',
    key: 'test-key',
    queue: 'test-queue',
  }

  beforeEach(() => {
    client = {
      publish: jest.fn(),
      request: jest.fn(),
      managedChannel: {
        assertQueue: jest.fn().mockResolvedValue(true),
        bindQueue: jest.fn().mockResolvedValue(true),
      },
    } as unknown as jest.Mocked<AmqpConnection>

    service = new RabbitMQService(client)
    jest.clearAllMocks()
  })

  describe('publish', () => {
    it('debe publicar un mensaje correctamente', async () => {
      await service.publish(router, { msg: 'hello' })

      expect(client.publish).toHaveBeenCalledWith(router.exchange, router.key, {
        msg: 'hello',
      })
    })

    it('debe lanzar error si falla la publicación', async () => {
      client.publish.mockRejectedValueOnce(new Error('publish error'))

      await expect(service.publish(router, { msg: 'fail' })).rejects.toThrow(
        'Error publicando el mensaje: publish error'
      )
    })
  })

  describe('registerQueue', () => {
    it('debe registrar la cola y devolver router', async () => {
      const result = await service.registerQueue(router)

      expect(client.managedChannel.assertQueue).toHaveBeenCalledWith(
        router.queue
      )
      expect(client.managedChannel.bindQueue).toHaveBeenCalledWith(
        router.queue,
        router.exchange,
        router.key
      )
      expect(result).toEqual(router)
    })

    it('debe devolver null si ocurre un error', async () => {
      ;(client.managedChannel.assertQueue as jest.Mock).mockRejectedValueOnce(
        new Error('queue error')
      )

      const result = await service.registerQueue(router)

      expect(result).toBeNull()
    })
  })

  describe('request', () => {
    it('debe realizar un request y devolver la respuesta', async () => {
      client.request.mockResolvedValueOnce({ data: 'ok' })

      const result = await service.request(router, { foo: 'bar' })

      expect(client.request).toHaveBeenCalledWith(
        expect.objectContaining({
          exchange: router.exchange,
          routingKey: router.key,
          payload: { foo: 'bar' },
          expiration: expect.any(Number),
          timeout: expect.any(Number),
        })
      )
      expect(result).toEqual({ data: 'ok' })
    })

    it('debe lanzar ExternalServiceException si falla el request', async () => {
      client.request.mockRejectedValueOnce(new Error('request error'))

      await expect(service.request(router, { foo: 'bar' })).rejects.toThrow(
        ExternalServiceException
      )
    })
  })
})
