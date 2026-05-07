import { Injectable, OnModuleInit } from '@nestjs/common'
import { InjectQueue } from '@nestjs/bull'
import { Queue } from 'bull'
import { crons } from './constants'
import { LoggerService } from '../logger'

@Injectable()
export class CronService implements OnModuleInit {
  constructor(
    protected logger: LoggerService,
    @InjectQueue(process.env.CRON_QUEUE)
    private queue: Queue
  ) {}

  // eslint-disable-next-line require-await
  async onModuleInit() {
    this.logger.info(`Inicio queue > ${this.queue.name}`)
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    crons.map(async (cron) => {
      await this.cronJobUnique({
        queue: this.queue,
        jobName: cron.jobName,
        cron: cron.tiempo,
        priority: cron.priority,
      })
    })
  }

  async cronJobUnique(params: {
    queue: Queue
    jobName: string
    cron: string
    priority: number
  }) {
    // Remueve todos los cron repetidos
    const repeatableJobs = await params.queue.getRepeatableJobs()

    for (const job of repeatableJobs) {
      if (job.name === params.jobName) {
        await params.queue.removeRepeatableByKey(job.key)
      }
    }

    // Adiciona en la cola un solo trabajo de cada cron
    await params.queue.add(
      params.jobName,
      {},
      {
        priority: params.priority, // prioridad del trabajo
        removeOnComplete: true, // remueve de redis todos los trabajos completados
        removeOnFail: true, // remueve de redis todos los trabajos fallidos
        repeat: { cron: params.cron, key: params.jobName }, // repite el trabajo con una cron expresion
        attempts: 1, // cuantas veces intenta los trabajos fallidos
      }
    )
  }
}
