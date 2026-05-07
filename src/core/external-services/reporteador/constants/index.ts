import { config } from 'dotenv'
config()

export const Constants = {
  rutaPlantillasPdf: process.env.RUTA_PLANTILLAS_PDF || 'plataforma-tramites',
}
