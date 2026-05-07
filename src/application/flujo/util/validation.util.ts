import { EsquemaValidacion } from '../constant'
import { validate } from 'class-validator'

export const validarSecciones = async (esquemas: EsquemaValidacion[]) => {
  const errores: string[] = []
  for (const esquema of esquemas) {
    const validationError = await validate(esquema.object, {
      forbidNonWhitelisted: true,
      whitelist: true,
    })
    if (validationError.length > 0) {
      errores.push(esquema.message)
    }
  }
  return errores
}
