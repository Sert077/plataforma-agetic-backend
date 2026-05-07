import 'express-session'

declare global {
  type PassportUser = {
    id: string // colocar el tipo según el modelo usuario.entity
    roles: Array<string>
    idRol?: string // rol principal
    rol?: string // rol principal
    idEntidad?: string | null
    entidad?: string | null
    exp?: number
    iat?: number
    error?: string
    tokenSet?: TokenSet // para aprobaciones
  }

  type PayloadType = {
    id: string
    roles: Array<string>
    idRol?: string // rol principal
    rol?: string // rol principal
    idEntidad?: string | null
    entidad?: string | null
    exp?: number
    iat?: number
  }
}

declare global {
  type PassportOidcUser = {
    id: string
    roles: Array<string>
    tokenSet: TokenSet
    idToken?: string
  }
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: PassportUser
  }
}

declare module 'express-session' {
  interface SessionData {
    origen: string
    passport: {
      user: PassportOidcUser
    }
  }
}
