import { Inject, Injectable } from '@nestjs/common'
import { RedisClient } from './redis.provider'

@Injectable()
export class RedisService {
  public constructor(
    @Inject('REDIS_CLIENT')
    private readonly client: RedisClient
  ) {}

  async set(key: string, value: string, expire?: number): Promise<void> {
    expire
      ? await this.client.set(key, value, 'EX', expire) // expire in seconds
      : await this.client.set(key, value)
  }

  async get(key: string): Promise<string | null> {
    return await this.client.get(key)
  }

  async hset(key: string, value: object): Promise<void> {
    await this.client.hset(key, value)
  }

  async hget(key: string, field: any): Promise<string | null> {
    return await this.client.hget(key, field)
  }

  async hgetall(key: string) {
    return await this.client.hgetall(key)
  }

  async del(key: string) {
    return await this.client.del(key)
  }

  getRedisClient() {
    return this.client
  }
}
