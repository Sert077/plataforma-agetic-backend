import { IsNotEmpty, IsString } from '@/common/validation'
import { ApiProperty } from '@nestjs/swagger'

export class DataMosparoDto {
  [key: string]: unknown

  @ApiProperty({
    description: 'Token de envió del Mosparo',
    example: 'ATz5qAwF68lOSZcXtUg31TgX1fQZ0vQircPnU07_EaM',
  })
  @IsNotEmpty()
  @IsString()
  _mosparo_submitToken: string

  @ApiProperty({
    description: 'Codigo de validación mosparo',
    example: '6xWMa2vB01pfmu7OR24pYAqho3DyGuo6iL2DUVgj55k',
  })
  @IsNotEmpty()
  @IsString()
  _mosparo_validationToken: string
}
