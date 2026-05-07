import { Module } from '@nestjs/common'
import { CronService } from './cron.service'
import { BullModule, OnQueueError, Processor } from '@nestjs/bull'
import { RedisModule } from '../external-services/redis/redis.module'
import { RedisService } from '../external-services/redis/redis.service'
import { LoggerService } from '../logger'

@Processor(`${process.env.CRON_QUEUE}`)
export class ConsumerCron {
  constructor(protected logger: LoggerService) {}

  @OnQueueError()
  onError(err: Error) {
    const errMsg = `//// ERROR DE CRON //// ${err.message}`
    this.logger.error(errMsg, err)
  }
}
@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [RedisModule],
      inject: [RedisService],
      useFactory: (redisService: RedisService) => ({
        redis: {
          ...redisService.getRedisClient().options,
          enableReadyCheck: false,
        },
      }),
    }),
    BullModule.registerQueue({
      name: process.env.CRON_QUEUE,
    }),
  ],
  providers: [LoggerService, CronService, ConsumerCron],
})
export class CronModule {}
