export class FirmadorDto {
  archivoBase64: string
  certificadoBase64: string
  certificadoPassword: string
}

export class VerificarPasswordDto {
  certificadoBase64: string
  certificadoPassword: string
}

export class ObtenerFirmasDto {
  archivoBase64: string
}
