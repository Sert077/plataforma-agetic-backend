import { Transform } from 'class-transformer'
import { IsNotEmpty } from '../../../common/validation'
import { IsString } from 'class-validator'

export class CrearBitacoraTramiteDto {
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  idTramitePaso: string

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  estadoPaso: string
}
