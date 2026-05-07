import { ApiProperty } from '@nestjs/swagger'
import { IsOptional, IsUUID } from '../validation'

export class ParamIdDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31', name: 'id' })
  @IsUUID()
  id: string
}

export class EdicionDto {
  @ApiProperty({
    example: '82396d2b-0279-4be1-8062-3bd5a0036c31',
    name: 'edicion',
  })
  @IsOptional()
  @IsUUID()
  edicion?: string
}
