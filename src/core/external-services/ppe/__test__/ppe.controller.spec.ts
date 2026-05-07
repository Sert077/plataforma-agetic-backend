import { Test, TestingModule } from '@nestjs/testing'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'
import { PPEController } from '../ppe.controller'
import { PPEService } from '../ppe.service'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { JwtService } from '@nestjs/jwt'

describe('PPEController', () => {
  let ppeController: PPEController
  let ppeService: PPEService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        HttpModule.registerAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => ({
            baseURL: configService.get('IOP_PPE_URL'),
            headers: {
              authorization: `Bearer ${configService.get('IOP_PPE_TOKEN')}`,
              'x-cpt-authorization': `${configService.get('IOP_PPE_TOKEN_CPT')}`,
            },
          }),
        }),
      ],
      controllers: [PPEController],
      providers: [
        PPEService,
        ConfigService,
        EventEmitter2,
        {
          provide: JwtService,
          useValue: {},
        },
      ],
    }).compile()

    ppeController = module.get(PPEController)
    ppeService = module.get(PPEService)
  })

  it('should be defined', () => {
    expect(ppeController).toBeDefined()
    expect(ppeService).toBeDefined()
  })
})
