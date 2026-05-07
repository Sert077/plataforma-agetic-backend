import { HttpExceptionFilter } from '@/common/filters/http-exception.filter'
import { MiddlewareConsumer, Module } from '@nestjs/common'
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core'
import { EventEmitterModule } from '@nestjs/event-emitter'
import { TimeoutInterceptor } from '@/common/interceptors'
import { LoggerMiddleware } from '@/common/middlewares'
import { CoreModule } from '@/core/core.module'
import { ConfigModule } from '@nestjs/config'
import { LoggerModule } from '@/core/logger'
import dotenv from 'dotenv'

import { ApplicationModule } from './application/application.module'
import { AppController } from './app.controller'
import packageJson from '../package.json'
import { TransaccionModule } from './common/transacciones/transaccion.module'
import { UsuarioModule } from './core/usuario/usuario.module'
import { seconds, ThrottlerModule } from '@nestjs/throttler'
import { SYNC_LIMIT, SYNC_TTL } from './common/constants'

dotenv.config()

@Module({
  imports: [
    LoggerModule.forRoot({
      console: process.env.LOG_CONSOLE,
      appName: packageJson.name,
      level: process.env.LOG_LEVEL,
      fileParams: process.env.LOG_PATH
        ? {
            path: process.env.LOG_PATH,
            size: process.env.LOG_SIZE,
            rotateInterval: process.env.LOG_INTERVAL,
          }
        : undefined,
      lokiParams: process.env.LOG_LOKI_URL
        ? {
            url: process.env.LOG_LOKI_URL,
            username: process.env.LOG_LOKI_USERNAME,
            password: process.env.LOG_LOKI_PASSWORD,
            batching: process.env.LOG_LOKI_BATCHING,
            batchInterval: process.env.LOG_LOKI_BATCH_INTERVAL,
          }
        : undefined,
      auditParams: {
        context: process.env.LOG_AUDIT,
      },
    }),
    ConfigModule.forRoot(),
    CoreModule,
    ApplicationModule,
    EventEmitterModule.forRoot(),
    TransaccionModule,
    UsuarioModule,
    ThrottlerModule.forRoot([
      { name: 'default', ttl: seconds(SYNC_TTL), limit: SYNC_LIMIT },
    ]),
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*')
  }
}
