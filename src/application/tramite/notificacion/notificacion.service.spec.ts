import { JwtService } from '@nestjs/jwt'
import { Test, TestingModule } from '@nestjs/testing'
import { NotificacionService } from './notificacion.service'

describe('NotificacionService', () => {
  let service: NotificacionService
  let jwtService: jest.Mocked<JwtService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificacionService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<NotificacionService>(NotificacionService)
    jwtService = module.get(JwtService)
  })

  describe('generarToken', () => {
    it('debería generar un token', () => {
      const tokenGenerado = 'token'
      jwtService.sign.mockReturnValue(tokenGenerado)

      const payload = {
        idTramiteCertificacion: 'tc0001',
        idTramitePaso: 'tp0001',
      }
      const expiracion = 2
      const result = service.generarToken(payload, expiracion)

      expect(result).toEqual(tokenGenerado)
    })
  })
})
