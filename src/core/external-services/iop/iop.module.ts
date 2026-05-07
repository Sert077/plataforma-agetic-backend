import { TypeOrmModule } from '@nestjs/typeorm'
import { Module } from '@nestjs/common'

import { SegipModule } from './segip/segip.module'
import { IOPRepository } from './iop.repository'
import { IOPService } from './iop.service'
import { IOP } from './iop.entity'

@Module({
  imports: [SegipModule, TypeOrmModule.forFeature([IOP])],
  providers: [IOPRepository, IOPService],
  exports: [SegipModule, IOPRepository, IOPService],
})
export class IopModule {}
