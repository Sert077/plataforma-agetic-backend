export class ReporteadorHtmlDto {
  html: string
  opciones: ReporteadorOpcionesDto
}

export class ReporteadorOpcionesDto {
  pageSize: string
  B: string // Margen abajo
  L: string // Margen izquierda
  R: string // Margen derecha
  T: string // Margen arriba
  orientation?: string
  headerSpacing?: number // Si el header tiene un espacio grande
  footerSpacing?: number // Si el header tiene un espacio grande
}
export class MarcaAguaDto {
  x: number
  y: number
  size: number
  text: string
  opacity: number
}

export class MarcaAguaImagenDto {
  x?: number
  y?: number
  width?: number
  height?: number
  opacity?: number
  rotate?: number
  base64Image: string
}

export class ReporteadorEjsDto {
  plantilla: string
  datos: object // Depende de la plantilla
  opciones: ReporteadorOpcionesDto
  header?: object // Depende de la plantilla
  footer?: object // Depende de la plantilla
  wkWaterMark?: MarcaAguaDto
  wkImageWaterMark?: MarcaAguaImagenDto
}
