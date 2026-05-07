/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import dotenv from 'dotenv'
import { LoggerService } from '../logger'
const logger = LoggerService.getInstance()

dotenv.config()
@WebSocketGateway(parseInt(`${process.env.WSS_PORT}`), {
  cors: { origin: process.env.WEBSOCKET_ORIGIN_CORS || '*' },
  transports: ['websocket'],
})
export class GatewayEvents
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server

  afterInit(server: any) {
    logger.info('init server')
  }

  handleConnection(client: Socket, ...args: any[]) {
    logger.info('New connection socket')
  }

  handleDisconnect(client: Socket) {
    logger.info('Disconnect socket')
  }
}
