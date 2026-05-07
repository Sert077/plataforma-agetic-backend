import { Test, TestingModule } from '@nestjs/testing'
import { RefreshTokensController } from './refreshTokens.controller'
import { RefreshTokensService } from '../service/refreshTokens.service'
import { ConfigService } from '@nestjs/config'

describe('RefreshTokensController', () => {
  let controller: RefreshTokensController
  let refreshTokensService: jest.Mocked<RefreshTokensService>
  let configService: jest.Mocked<ConfigService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RefreshTokensController],
      providers: [
        {
          provide: RefreshTokensService,
          useValue: {
            createAccessToken: jest.fn(),
            removeByid: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile()

    controller = module.get<RefreshTokensController>(RefreshTokensController)
    refreshTokensService = module.get(
      RefreshTokensService
    ) as jest.Mocked<RefreshTokensService>
    configService = module.get(ConfigService) as jest.Mocked<ConfigService>
  })

  describe('getAccessToken', () => {
    it('debe devolver access token y setear cookie si existe refresh_token', async () => {
      const req: any = { cookies: { jid: 'refresh-token-id' } }
      const res: any = {
        cookie: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      }
      const body = { token: 'valid-token' }

      refreshTokensService.createAccessToken.mockResolvedValueOnce({
        data: { access_token: 'signed-token' } as any,
        refresh_token: { id: 'new-rt' },
      })

      configService.get.mockImplementation((key: string) => {
        if (key === 'REFRESH_TOKEN_NAME') return 'jid'
        return undefined
      })

      await controller.getAccessToken(req, res, body)

      expect(refreshTokensService.createAccessToken).toHaveBeenCalledWith(
        'refresh-token-id',
        body
      )
      expect(res.cookie).toHaveBeenCalledWith(
        'jid',
        'new-rt',
        expect.any(Object) // CookieService.makeConfig devuelve config
      )
      expect(res.status).toHaveBeenCalledWith(200)
      expect(res.json).toHaveBeenCalledWith({
        finalizado: true,
        mensaje: 'ok',
        datos: { access_token: 'signed-token' },
      })
    })

    it('debe devolver access token sin setear cookie si no hay refresh_token', async () => {
      const req: any = { cookies: { jid: 'refresh-token-id' } }
      const res: any = {
        cookie: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      }
      const body = { token: 'valid-token' }

      refreshTokensService.createAccessToken.mockResolvedValueOnce({
        data: { access_token: 'signed-token' } as any,
        refresh_token: null,
      })

      await controller.getAccessToken(req, res, body)

      expect(res.cookie).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(200)
      expect(res.json).toHaveBeenCalledWith({
        finalizado: true,
        mensaje: 'ok',
        datos: { access_token: 'signed-token' },
      })
    })
  })

  describe('eliminarRefreshToken', () => {
    it('debe llamar a refreshTokensService.removeByid y retornar resultado', async () => {
      refreshTokensService.removeByid.mockResolvedValueOnce({ success: true })

      const result = await controller.eliminarRefreshToken('rt-id')

      expect(refreshTokensService.removeByid).toHaveBeenCalledWith('rt-id')
      expect(result).toEqual({ success: true })
    })
  })
})
