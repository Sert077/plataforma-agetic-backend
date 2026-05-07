export const isSuccessStatusCode = (statusCode: number): boolean => {
  return statusCode >= 200 && statusCode < 300
}

export const isServerErrorStatusCode = (statusCode: number): boolean => {
  return statusCode >= 500 && statusCode < 600
}

export function generarRutaDinamica(obj = {}, url: string) {
  let result = url
  for (const key in obj) {
    result = result.replace(`{{${key}}}`, obj[key])
  }
  return result
}

/**
 * Valida si el PEM es valido
 * @param pem llave en formato PEM
 */
export function isValidPEM(pem: string): boolean {
  const pemRegex =
    /^-----BEGIN ([A-Z0-9 ]+)-----\n([a-zA-Z0-9+/=\r\n]+)\n-----END \1-----$/

  return !!pem.trim().match(pemRegex)
}
