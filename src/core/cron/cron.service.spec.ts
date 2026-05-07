import { Test, TestingModule } from '@nestjs/testing'
import { CronService } from './cron.service'
import { LoggerService } from '../logger'
import { Queue } from 'bull'
import { crons } from './constants'
import { getQueueToken } from '@nestjs/bull'

describe('CronService', () => {
  let service: CronService
  let queueMock: jest.Mocked<Queue>

  beforeEach(async () => {
    process.env.CRON_QUEUE = 'default'

    queueMock = {
      name: 'test-queue',
      getRepeatableJobs: jest.fn().mockResolvedValue([]),
      removeRepeatableByKey: jest.fn().mockResolvedValue(undefined),
      add: jest.fn().mockResolvedValue(undefined),
    } as any

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CronService,
        {
          provide: LoggerService,
          useValue: {
            error: jest.fn(),
            info: jest.fn(),
            warn: jest.fn(),
          },
        },
        { provide: getQueueToken(process.env.CRON_QUEUE), useValue: queueMock },
      ],
    }).compile()

    service = module.get<CronService>(CronService)
  })

  describe('onModuleInit', () => {
    it('Debería llamar a cronJobUnique para cada cron', async () => {
      const spy = jest.spyOn(service, 'cronJobUnique').mockResolvedValue()

      await service.onModuleInit()

      expect(spy).toHaveBeenCalledTimes(crons.length)

      crons.forEach((cron) => {
        expect(spy).toHaveBeenCalledWith({
          queue: queueMock,
          jobName: cron.jobName,
          cron: cron.tiempo,
          priority: cron.priority,
        })
      })
    })
  })

  describe('cronJobUnique', () => {
    it('Debería eliminar trabajos repetidos y añadir uno nuevo', async () => {
      queueMock.getRepeatableJobs.mockResolvedValue([
        { name: 'job1', key: 'job1-key' },
        { name: 'job2', key: 'job2-key' },
      ] as any)

      await service.cronJobUnique({
        queue: queueMock,
        jobName: 'job1',
        cron: '* * * * *',
        priority: 1,
      })

      expect(queueMock.removeRepeatableByKey).toHaveBeenCalledWith('job1-key')
      expect(queueMock.add).toHaveBeenCalledWith(
        'job1',
        {},
        expect.objectContaining({
          priority: 1,
          removeOnComplete: true,
          removeOnFail: true,
          repeat: { cron: '* * * * *', key: 'job1' },
          attempts: 1,
        })
      )
    })
  })
})
