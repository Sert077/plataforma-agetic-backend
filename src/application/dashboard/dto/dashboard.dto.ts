import { IsDate, IsNotEmpty } from '@/common/validation'
import { Transform } from 'class-transformer'
import { ApiProperty } from '@nestjs/swagger'

export class DashboardDto {
  @ApiProperty({
    type: 'string',
    format: 'date',
  })
  @IsNotEmpty()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  fecha: Date
}
