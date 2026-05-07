import { ConfigModule, ConfigService } from '@nestjs/config'
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq'
import { Module } from '@nestjs/common'

import { RabbitMQService } from './broker.service'

@Module({
  imports: [
    RabbitMQModule.forRootAsync(RabbitMQModule, {
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const TIMEOUT = 30000
        const hosts = configService.get('RABBITMQ_HOST')
        const port = configService.get('RABBITMQ_PORT')
        const user = configService.get('RABBITMQ_USER')
        const pass = configService.get('RABBITMQ_PASS')
        const exchange = configService.get('RABBITMQ_EXCHANGE')
        const rabbitmqUseSsl = configService.get('RABBITMQ_USE_SSL') === 'true'
        const rabbitmqVerifySsl =
          configService.get('RABBITMQ_VERIFY_SSL') === 'true'

        const uri = `${rabbitmqUseSsl ? 'amqps' : 'amqp'}://${user}:${pass}@${hosts}:${port}`
        const exchanges = [
          {
            name: `${exchange}`,
            type: 'topic',
          },
        ]

        const configOptions = {
          prefetchCount: 1,
          connectionInitOptions: {
            wait: false,
            timeout: TIMEOUT,
          },
          connectionManagerOptions: {
            connectionOptions: rabbitmqUseSsl
              ? {
                  rejectUnauthorized: rabbitmqVerifySsl,
                }
              : {},
          },
        }

        return {
          uri,
          exchanges,
          ...configOptions,
        }
      },
    }),
    BrokerModule,
  ],
  exports: [RabbitMQService],
  providers: [RabbitMQService, ConfigService],
})
export class BrokerModule {}
