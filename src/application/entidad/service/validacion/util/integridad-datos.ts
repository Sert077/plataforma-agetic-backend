import * as crypto from 'crypto'

export class DataIntegrity {
  /**
   * Genera un hash SHA-256 con los datos parciales del objeto,
   * de acuerdo a la lista de claves proporcionadas.
   *
   * @param datos - Objeto que contiene los datos.
   * @param claves - Lista de claves que deben incluirse en el hash.
   * @returns Un hash SHA-256.
   */
  public static generarHash(
    datos: Record<string, any>,
    claves: string[]
  ): string {
    const datosSeleccionados: Record<string, any> = {}
    for (const clave of claves) {
      datosSeleccionados[clave] = datos[clave]
    }

    const json = JSON.stringify(datosSeleccionados)
    return crypto.createHash('sha256').update(json).digest('hex')
  }

  /**
   * Verifica si el hash proporcionado coincide con el hash calculado,
   * de acuerdo a la lista de claves proporcionadas.
   *
   * @param datos - Objeto que contiene los datos.
   * @param claves - Lista de claves que deben incluirse en el hash de verificación.
   * @param hash - Hash SHA-256 previamente generado para comparación.
   * @returns `true` si los datos seleccionados coinciden con el hash, `false` en caso contrario.
   */
  public static verificarHash(
    datos: Record<string, any>,
    claves: string[],
    hash: string
  ): boolean {
    const hashEsperado = this.generarHash(datos, claves)
    return hashEsperado === hash
  }

  public static createHash(datos: Record<string, any>) {
    const json = JSON.stringify(datos)
    return crypto.createHash('sha256').update(json).digest('hex')
  }

  public static verifyHash(hash: string, datos: Record<string, any>) {
    const hashEsperado = this.createHash(datos)
    return hashEsperado === hash
  }
}
