import { Global, Module } from '@nestjs/common'
import { TransaccionManager } from './transaccion-manager'

@Global()
@Module({
  providers: [TransaccionManager],
  exports: [TransaccionManager],
})
export class TransaccionModule {}
