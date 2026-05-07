import dayjs from 'dayjs'
import 'dayjs/locale/es'

dayjs.locale('es')

export interface EncabezadoFormularioDto {
  cite: string
}

export interface TituloFormularioDto {
  nombreTramite: string
  tituloFormulario: string
  subtituloFormulario: string
}

export class TemplateService {
  static generarEncabezadoFormulario(datos: EncabezadoFormularioDto) {
    const { cite } = datos
    const fechaActualFormateada = dayjs().format('D [de] MMMM [de] YYYY')
    return {
      nombre: '12IR7ICBWQ',
      icono: 'solar:card-bold-duotone',
      tipo: 'encabezado',
      titulo: 'Encabezado',
      descripcion: '',
      componente: 'encabezado',
      mostrarEncabezado: false,
      estructura: [
        {
          id: 'ID8XC8G9CF',
          tipo: 'titulo',
          filas: 1,
          nombre: 'citeFormulario',
          titulo: 'Cite del Formulario',
          columnas: 6,
          categoria: 'presentador',
          requerido: false,
          valorDefecto: `<p>${cite}</p>`,
          deshabilitado: false,
        },
        {
          id: 'IFTA0MGOZK',
          tipo: 'titulo',
          filas: 1,
          nombre: 'fechaActual',
          titulo: 'Fecha Actual',
          columnas: 6,
          categoria: 'presentador',
          requerido: false,
          valorDefecto: `<p style="text-align: right">${fechaActualFormateada}</p>`,
          deshabilitado: false,
        },
        {
          id: 'M3A5UUXDRY',
          nombre: `cite`,
          tipo: 'contexto',
          titulo: `Cite`,
          requerido: false,
          deshabilitado: false,
          valorDefecto: '',
          columnas: 12,
          categoria: 'contexto',
        },
      ],
      acciones: [],
      id: '12IR7ICBWQ',
      contexto: [],
      altoEncabezado: 3,
    }
  }

  static generarSeccionTituloFormulario(datos: TituloFormularioDto) {
    const { nombreTramite, tituloFormulario, subtituloFormulario } = datos
    return {
      nombre: 'O75A7TFZNJ',
      icono: 'solar:text-field-focus-bold-duotone',
      tipo: 'texto-enriquecido',
      titulo: 'Titulo Formulario',
      descripcion: '',
      componente: 'textEnriquecido',
      mostrarEncabezado: false,
      estructura: [],
      acciones: [],
      id: 'O75A7TFZNJ',
      valorDefecto: `<p style="text-align: center">TRÁMITE: ${nombreTramite}</p><h2 style="text-align: center">${tituloFormulario}</h2><p style="text-align: center">${subtituloFormulario}</p>`,
    }
  }

  static generarPieCertificado() {
    return {
      nombre: '12I37ICBWX',
      icono: 'solar:card-bold-duotone',
      tipo: 'piePagina',
      titulo: 'Pie de pagina',
      descripcion: '',
      componente: 'piePagina',
      mostrarEncabezado: false,
      estructura: [
        {
          id: 'ID7PQ1M6VB',
          tipo: 'titulo',
          filas: 1,
          nombre: 'enlace',
          titulo: 'Enlace',
          columnas: 12,
          categoria: 'presentador',
          requerido: false,
          valorDefecto: `<p style="font-size: 10px; font-weight:500px">Escanéa el QR con la aplicación de Ciudadanía Digital para verificar si el documento es válido
          o ingresa al portal público de la Platafoma ${process.env.URL_FRONTEND ?? ''}</p>`,
          deshabilitado: false,
        },
      ],
      acciones: [],
      id: '12IR7IABWQ',
      contexto: [],
      altoEncabezado: 3,
    }
  }
}
