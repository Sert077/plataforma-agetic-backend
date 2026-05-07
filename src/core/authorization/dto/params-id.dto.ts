import { IsUUID } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'

export class RolUuidDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31', name: 'id' })
  @IsUUID()
  idRol: string
}
