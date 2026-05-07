import { Module } from '@nestjs/common'
import { MosparoService } from '@/core/mosparo/service/mosparo.service'

@Module({
  controllers: [],
  providers: [MosparoService],
  imports: [],
  exports: [MosparoService],
})
export class MosparoModule {}
