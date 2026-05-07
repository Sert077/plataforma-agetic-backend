import {
  CODIGO_SESION_SOLICITANTE,
  CODIGO_VARIABLES_GLOBALES,
  Status,
} from '@/common/constants'

export type RecursoType =
  | 'peticiones'
  | 'credenciales'
  | 'grupos'
  | 'asignaciones-permisos'
  | 'formularios'
  | 'certificados'
  | 'imagenes'
  | 'logos'

export const FlujoEstado = {
  PUBLICADO: Status.PUBLISHED,
  INACTIVO: Status.INACTIVE,
  DESPUBLICADO: Status.UNPUBLISHED,
  BORRADO: Status.DELETE,
}

export const FlujoTipo = {
  ASISTIDO: 'ASISTIDO',
  DIGITAL: 'DIGITAL',
}

export const NodoEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

export const PlantillaEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

export const NodoTipo = {
  INICIO: 'inicio',
  FIN: 'fin',
  FORM: 'formulario',
  IOP: 'iop',
  PPE: 'ppe',
  DECISION: 'decision',
  CERTIFICADO: 'certificado',
  MENSAJERIA: 'mensajeria',
  TAREA: 'tarea',
  DERIVADOR: 'derivador',
  IOP_CIFRADO: 'iop_cifrado',
}

export const nodosAsistidos = [
  NodoTipo.FORM,
  NodoTipo.CERTIFICADO,
  NodoTipo.PPE,
]

export const ConexionEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

export const GrupoEstado = {
  INACTIVO: Status.INACTIVE,
  BORRADO: Status.DELETE,
  PUBLICADO: Status.PUBLISHED,
}

export const AsignacionPermisoEstado = {
  ACTIV0: Status.ACTIVE,
  INACTIV0: Status.INACTIVE,
}

export const UsuarioAsignadoEstado = {
  ACTIV0: Status.ACTIVE,
  INACTIV0: Status.INACTIVE,
}

export const GrupoUsuarioEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

export const TipoCampo = {
  seccion: 'seccion',
  objeto: 'object',
  tabla: 'array',
  'texto-enriquecido': 'object',
  numero: 'number',
  seleccion: 'string',
  texto: 'string',
  'area-texto': 'string',
  check: 'boolean',
  fecha: 'date',
  hora: 'string',
  contexto: 'string',
  titulo: 'string',
  enlace: 'string',
  informacion: 'string',
  encabezado: 'object',
  'pie-pagina': 'object',
}

export const ConexionTipo = {
  RECHAZAR: 'RECHAZAR',
  OBSERVAR: 'OBSERVAR',
  CONTINUAR: 'CONTINUAR',
}

export enum TipoAsignacionPermisoEnum {
  TODOS = 'TODOS',
  ALEATORIO = 'ALEATORIO',
  USUARIO = 'USUARIO',
}

export enum FuenteDatos {
  DINAMICO = 'DINAMICO',
  ESTADTICO = 'ESTATICO',
}

export interface EsquemaValidacion {
  object: any
  message: string
}

export const ObjetoDatosSolicitante = {
  icono: 'solar:user-circle-bold-duotone',
  titulo: 'Datos del solicitante',
  nombre: CODIGO_SESION_SOLICITANTE,
  tipo: 'object',
  requerido: true,
  campos: [
    {
      titulo: 'Número de documento',
      nombre: 'ssndtNroDocumento',
      tipo: 'string',
      requerido: true,
      campos: [],
    },
    {
      titulo: 'Nombres',
      nombre: 'ssndtNombres',
      tipo: 'string',
      requerido: true,
      campos: [],
    },
    {
      titulo: 'Primer apellido',
      nombre: 'ssndtPrimerApellido',
      tipo: 'string',
      requerido: false,
      campos: [],
    },
    {
      titulo: 'Segundo apellido',
      nombre: 'ssndtSegundoApellido',
      tipo: 'string',
      requerido: false,
      campos: [],
    },
    {
      titulo: 'Fecha de nacimiento',
      nombre: 'ssndtFechaNacimiento',
      tipo: 'date',
      requerido: true,
      campos: [],
    },
    {
      titulo: 'Género',
      nombre: 'ssndtGenero',
      tipo: 'string',
      requerido: false,
      campos: [],
    },
    {
      titulo: 'Teléfono',
      nombre: 'ssndtTelefono',
      tipo: 'string',
      requerido: false,
      campos: [],
    },
    {
      titulo: 'Correo',
      nombre: 'ssndtCorreo',
      tipo: 'string',
      requerido: false,
      campos: [],
    },
    {
      titulo: 'Nombre completo',
      nombre: 'ssndtNombreCompleto',
      tipo: 'string',
      requerido: true,
      campos: [],
    },
  ],
}

export const ObjetoDatosGlobales = {
  icono: 'solar:earth-bold-duotone',
  titulo: 'Datos globales',
  nombre: CODIGO_VARIABLES_GLOBALES,
  tipo: 'object',
  requerido: true,
  campos: [
    {
      titulo: 'Fecha actual',
      nombre: 'fechaActual',
      tipo: 'date',
      requerido: true,
      campos: [],
    },
    {
      titulo: 'Hora actual',
      nombre: 'horaActual',
      tipo: 'string',
      requerido: true,
      campos: [],
    },
    {
      titulo: 'Nombre de trámite',
      nombre: 'nombreTramite',
      tipo: 'string',
      requerido: true,
      campos: [],
    },
    {
      titulo: 'Nombre de unidad',
      nombre: 'nombreUnidad',
      tipo: 'string',
      requerido: true,
      campos: [],
    },
  ],
}

export enum TipoVersion {
  MAYOR = 'MAYOR',
  MENOR = 'MENOR',
}

export const Campos = {
  TEXTO: 'texto',
  AREA_TEXTO: 'area-texto',
  NUMERO: 'numero',
  FECHA: 'fecha',
  ARCHIVO: 'archivo',
  HORA: 'hora',
  CHECK: 'check',
  SELECCION: 'seleccion',
  TITULO: 'titulo',
  ENLACE: 'enlace',
  INFORMACION: 'informacion',
  IMAGEN: 'imagen',
  LOGO: 'logo',
  TEXTO_ENRIQUECIDO: 'texto-enriquecido',
  MAPA: 'mapa',
  CONTEXTO: 'contexto',
  TABLA: 'tabla',
}

export enum Operacion {
  FILTRAR = 'filtrar',
  BUSCAR = 'buscar',
  FORMATEAR = 'formatear',
}

export enum TipoDatoTarea {
  TEXTO = 'string',
  NUMERO = 'number',
  FECHA = 'date',
  BOOLEANO = 'boolean',
}

export enum TipoFirma {
  TOKEN = 'token',
  CERTIFICADO = 'certificado',
}

export enum FuncionesTransformacion {
  // Numero
  MILES = 'MILES',
  MONEDA = 'MONEDA',
  GENERAL = 'GENERAL',
  PORCENTAJE = 'PORCENTAJE',

  // Fechas
  ANO = 'ANO',
  HORA = 'HORA',
  CORTO = 'CORTO',
  MES_ANO = 'MES_ANO',
  CORTO_HORA = 'CORTO_HORA',
  NOMBRE_MES = 'NOMBRE_MES',
  LITERAL_CORTO = 'LITERAL_CORTO',
  LITERAL_CORTO_HORA = 'LITERAL_CORTO_HORA',
}
