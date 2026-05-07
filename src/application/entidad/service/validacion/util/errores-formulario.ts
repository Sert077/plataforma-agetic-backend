import {
  CampoDto,
  EncabezadoDto,
  ObjetoDto,
  PieDePaginaDto,
  SeccionDto,
  TablaDto,
  TextoEnriquecidoDto,
} from '@/application/entidad/dtos'

export interface ErrorComponente {
  titulo: string
  tipo: string
  codigo?: string
  icono?: string
  errores: Array<string>
}

// Para errores a nivel de formulario
export interface FormDto {
  titulo: string
  codigo: string
  tipo: string
  icono?: string
}

export class ErroresFormulario {
  private erroresComponentes: ErrorComponente[]

  constructor() {
    this.erroresComponentes = []
  }

  agregarErrorComponente(
    componente:
      | TablaDto
      | SeccionDto
      | ObjetoDto
      | CampoDto
      | TextoEnriquecidoDto
      | FormDto
      | EncabezadoDto
      | PieDePaginaDto,
    error: string
  ) {
    let titulo: string | undefined
    let codigo: string
    let icono: string = ''
    switch (componente.tipo) {
      case 'seccion':
      case 'tabla':
        titulo = (componente as TablaDto).tablaConfig?.titulo
        codigo = (componente as TablaDto).nombre
        icono = (componente as TablaDto).icono
        break
      case 'texto-enriquecido':
      case 'objeto': {
        const comp = componente as
          | ObjetoDto
          | TablaDto
          | TextoEnriquecidoDto
          | SeccionDto
        codigo = comp.nombre
        icono = comp.icono
        break
      }
      case 'formulario':
        codigo = (componente as FormDto).codigo
        break
      default:
        codigo = (componente as CampoDto).id
        break
    }

    const errorComponente = this.buscarErrorComponente(codigo)

    if (errorComponente) {
      errorComponente.errores.push(error)
    } else {
      this.erroresComponentes.push({
        titulo: titulo ?? componente.titulo,
        tipo: componente.tipo,
        icono: icono,
        codigo: codigo,
        errores: [error],
      })
    }
  }

  obtenerErroresComponentes() {
    return this.erroresComponentes
  }

  buscarErrorComponente(codigo: string) {
    return this.erroresComponentes.find(
      (errorComponente) => errorComponente.codigo === codigo
    )
  }
}
