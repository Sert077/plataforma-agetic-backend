import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

import { IsUUID } from '../../../common/validation'
import { IsString } from 'class-validator'

export class FormularioUuidDto {
  @ApiProperty({ example: 'a9d1a5cc-4590-5c67-a0b2-a4b37b862802' })
  @IsUUID()
  idFormulario: string
}

export class FormularioCodigoDto {
  @ApiProperty({ example: 'FORM610' })
  @IsString()
  @Transform(({ value }) => value?.trim?.() ?? value)
  codigoFormulario: string
}

export class ObjetoUuidDto {
  @ApiProperty({ example: 'c8666aa9-99df-40f7-9207-237c182c9010' })
  @IsUUID()
  idObjeto: string
}

export class EntidadUuidDto {
  @ApiProperty({
    example: '82396d2b-0279-4be1-8062-3bd5a0036c31',
    name: 'idEntidad',
  })
  @IsUUID()
  idEntidad: string
}

export class ArchivoUuidDto {
  @ApiProperty({
    example: '82396d2b-0279-4be1-8062-3bd5a0036c31',
    name: 'idArchivo',
  })
  @IsUUID()
  idArchivo: string
}

export class CredencialUuidDto {
  @ApiProperty({
    example: '82396d2b-0279-4be1-8062-3bd5a0036c31',
    name: 'idCredencial',
  })
  @IsUUID()
  idCredencial: string
}

export class ArchivoSolicitanteQueryDto {
  @ApiProperty({
    example: '82396d2b-0279-4be1-8062-3bd5a0036c31',
    name: 'idEntidad',
  })
  @IsUUID()
  idEntidad: string
}

export class PeticionUuidDto {
  @ApiProperty({ example: '82396d2b-0279-4be1-8062-3bd5a0036c31', name: 'id' })
  @IsUUID()
  idPeticion: string
}
