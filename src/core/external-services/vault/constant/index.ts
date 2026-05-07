import dotenv from 'dotenv'
dotenv.config()

export const VaultLlaves = {
  FORMULARIOS: `${process.env.BUCKET_TEMPLATES}`,
  TRAMITES: `${process.env.BUCKET_WORKFLOW}`,
}
