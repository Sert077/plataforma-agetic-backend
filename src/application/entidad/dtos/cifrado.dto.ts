import { ApiProperty } from '@nestjs/swagger'

export class PersonaDto {
  @ApiProperty({ example: 'CI' })
  tipoId: string

  @ApiProperty({ example: '4160481' })
  valorId: string

  @ApiProperty({ example: '' })
  complemento: string
}

export class RefDto {
  @ApiProperty({ example: 'uuid-solicitud-123' })
  idSolicitud: string

  @ApiProperty({ example: 'TRAM-CERT_NAC' })
  codTramite: string

  @ApiProperty({ example: '2025-001' })
  nroTramite: string

  @ApiProperty({ example: 'usuario.ejemplo' })
  usuario: string

  @ApiProperty({ example: 'ENTIDAD_CONSUMIDORA_X' })
  idEntidadConsumidora: string

  @ApiProperty({ type: () => PersonaDto, isArray: true })
  personas: PersonaDto[]
}

export class DatDto {
  @ApiProperty({ example: '<carga útil cifrada>' })
  datos: string

  @ApiProperty({ example: '<iv>:<hmac>:<llaveCifrada>' })
  llave: string
}

export class CifradoResponse {
  @ApiProperty({ type: () => RefDto })
  ref: RefDto

  @ApiProperty({ type: () => DatDto })
  dat: DatDto
}

export class DatDtoResponse {
  @ApiProperty({ type: () => DatDto })
  dat: DatDto
}
