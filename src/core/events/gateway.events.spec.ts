const mockLogger = { info: jest.fn() }

jest.mock('../logger', () => ({
  LoggerService: {
    getInstance: jest.fn(() => mockLogger),
  },
}))

import { Socket } from 'socket.io'
import { GatewayEvents } from './gateway.events'

describe('GatewayEvents', () => {
  let gateway: GatewayEvents

  beforeEach(() => {
    gateway = new GatewayEvents()
    jest.clearAllMocks()
  })

  it('Inicialización de gateway', () => {
    gateway.afterInit({})
    expect(mockLogger.info).toHaveBeenCalledWith('init server')
  })

  it('Conexión de socket', () => {
    const client = { id: '123' } as Socket
    gateway.handleConnection(client)
    expect(mockLogger.info).toHaveBeenCalledWith('New connection socket')
  })

  it('Desconexión de socket', () => {
    const client = { id: '123' } as Socket
    gateway.handleDisconnect(client)
    expect(mockLogger.info).toHaveBeenCalledWith('Disconnect socket')
  })
})
