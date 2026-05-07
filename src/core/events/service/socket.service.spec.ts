import { Test, TestingModule } from '@nestjs/testing'
import { ConfigService } from '@nestjs/config'
import { GatewayEvents } from '../gateway.events'
import { socktService } from './socket.service'
import { TextService } from '@/common/lib/text.service'

describe('socktService', () => {
  let service: socktService
  let socketMock: any
  let configMock: jest.Mocked<ConfigService>

  beforeEach(async () => {
    socketMock = {
      server: {
        emit: jest.fn(),
      },
    }

    configMock = {
      get: jest.fn(),
    } as any

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        socktService,
        { provide: GatewayEvents, useValue: socketMock },
        { provide: ConfigService, useValue: configMock },
      ],
    }).compile()

    service = module.get<socktService>(socktService)

    service['logger'] = {
      info: jest.fn(),
      error: jest.fn(),
    } as any
  })

  describe('emitir', () => {
    it('Debería llamar a socket.server.emit con los parámetros correctos', () => {
      service.emitir('evento-test', { foo: 'bar' })
      expect(socketMock.server.emit).toHaveBeenCalledWith('evento-test', {
        foo: 'bar',
      })
    })

    it('debería loguear error si falla', () => {
      socketMock.server.emit.mockImplementationOnce(() => {
        throw new Error('fallo socket')
      })
      service.emitir('evento-test', { foo: 'bar' })
      expect(service['logger'].error).toHaveBeenCalledWith(
        expect.stringContaining('Error al enviar evento socket: evento-test')
      )
    })
  })

  describe('enviar', () => {
    const idRol = TextService.generateUuid()

    it('Debería emitir sin rol', async () => {
      configMock.get.mockReturnValue('canal-socket')

      await service.enviar('CANAL')

      expect(socketMock.server.emit).toHaveBeenCalledWith(
        'canal-socket',
        'Actualización de formulario'
      )
      expect(service['logger'].info).toHaveBeenCalled()
    })

    it('Debería emitir con rol', async () => {
      configMock.get.mockReturnValue('canal-socket')

      await service.enviar('CANAL', idRol)

      expect(socketMock.server.emit).toHaveBeenCalledWith(
        `canal-socket-${idRol}`,
        'Actualización de formulario'
      )
    })

    it('Debería loguear error si falla', async () => {
      configMock.get.mockReturnValue('canal-socket')
      const mensaje = 'Error al enviar'
      socketMock.server.emit.mockImplementationOnce(() => {
        throw new Error(mensaje)
      })

      await service.enviar('CANAL', idRol)

      expect(service['logger'].error).toHaveBeenCalledWith(
        expect.stringContaining(
          `Error al enviar evento socket: canal-socket-${idRol} - Actualización de formulario -> error: Error: ${mensaje}`
        )
      )
    })
  })

  describe('refreshTramiteCertificacion', () => {
    const idTramiteCertificacion = TextService.generateUuid()
    it('Debería emitir correctamente', async () => {
      await service.refreshTramiteCertificacion(idTramiteCertificacion)

      expect(socketMock.server.emit).toHaveBeenCalledWith(
        idTramiteCertificacion
      )
      expect(service['logger'].info).toHaveBeenCalledWith([
        `------------ Se envia socket de refresh del tramite certificacion ${idTramiteCertificacion} ------------`,
      ])
    })

    it('Debería loguear error si falla', async () => {
      const mensaje = 'Error al refrescar'
      socketMock.server.emit.mockImplementationOnce(() => {
        throw new Error(mensaje)
      })
      configMock.get.mockReturnValue('refresh')

      await service.refreshTramiteCertificacion(idTramiteCertificacion)

      expect(service['logger'].error).toHaveBeenCalledWith(
        expect.stringContaining(
          `Error al enviar evento socket: refresh - Refresh Tramite certificacion -> error: Error: ${mensaje}`
        )
      )
    })
  })
})
