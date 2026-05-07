import { Provider } from '@nestjs/common'
import Redis from 'ioredis'
import * as dotenv from 'dotenv'
dotenv.config()

export type RedisClient = Redis
const sentinels = process.env.REDIS_SENTINEL_HOSTS

const options = sentinels
  ? {
      password: process.env.REDIS_PASSWORD,
      sentinels: sentinels.split(',').map((host) => {
        const [hostName, port] = host.split(':')
        return { host: hostName, port: parseInt(port) }
      }),
      name: process.env.REDIS_MASTER_SET,
      ...(process.env.REDIS_USE_SSL === 'true'
        ? {
            tls: {
              rejectUnauthorized: process.env.REDIS_VERIFY_SSL === 'true',
              servername: process.env.REDIS_MASTER_SET,
            },
          }
        : {}),
    }
  : {
      password: process.env.REDIS_PASSWORD,
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      ...(process.env.REDIS_USE_SSL === 'true'
        ? {
            tls: {
              rejectUnauthorized: process.env.REDIS_VERIFY_SSL === 'true',
              servername: process.env.REDIS_HOST,
            },
          }
        : {}),
    }

export const redisProvider: Provider = {
  useFactory: (): RedisClient => {
    return new Redis(options)
  },
  provide: 'REDIS_CLIENT',
}
