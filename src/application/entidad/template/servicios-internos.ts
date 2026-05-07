import { CategoriaPeticion } from '@/common/constants'
import { TipoPeticionEnum, MetodoPeticionEnum } from '../constants'

export const CodigoServicio = {
  SEGIP: 'SEGIP01',
}

interface TemplateSegipDto {
  urlBase: string
  idCredencial: string
  idEntidad: string
}

export const crearTemplatePeticionSegip = ({
  urlBase,
  idCredencial,
  idEntidad,
}: TemplateSegipDto) => ({
  titulo: 'Contrastación SEGIP',
  descripcion: 'Servicio de contrastación SEGIP',
  tipo: TipoPeticionEnum.INTERNO,
  categoria: CategoriaPeticion.RECUPERACION,
  codigo: CodigoServicio.SEGIP,
  urlBase: urlBase,
  urlRecurso: '/v2/personas/contrastacion',
  urlEstado: '/v2/status',
  metodo: MetodoPeticionEnum.GET,
  encabezados: [
    { clave: 'Authorization', valor: idCredencial, dinamico: true },
  ],
  body: [
    {
      id: '6X1CIRUHD0',
      tipo: 'string',
      campos: [],
      nombre: 'tipoDocumento',
      titulo: 'TipoDocumento',
      requerido: true,
    },
    {
      id: 'SOEZ2J57HX',
      tipo: 'string',
      campos: [],
      nombre: 'nroDocumento',
      titulo: 'NroDocumento',
      requerido: true,
    },
    {
      id: '35LHUUPWPV',
      tipo: 'string',
      campos: [],
      nombre: 'nombres',
      titulo: 'Nombres',
      requerido: true,
    },
    {
      id: '3XCCOUNVUG',
      tipo: 'string',
      campos: [],
      nombre: 'primerApellido',
      titulo: 'PrimerApellido',
      requerido: false,
    },
    {
      id: 'ZHSL9SLMBL',
      tipo: 'string',
      campos: [],
      nombre: 'segundoApellido',
      titulo: 'SegundoApellido',
      requerido: false,
    },
    {
      id: 'JMWOGA791S',
      tipo: 'date',
      campos: [],
      nombre: 'fechaNacimiento',
      titulo: 'FechaNacimiento',
      requerido: true,
    },
  ],
  respuesta: [
    {
      id: '7GIOC1IAM6',
      tipo: 'boolean',
      campos: [],
      nombre: 'finalizado',
      titulo: 'Finalizado',
      requerido: true,
    },
    {
      id: '4LINMK2J9X',
      tipo: 'string',
      campos: [],
      nombre: 'mensaje',
      titulo: 'Mensaje',
      requerido: true,
    },
    {
      id: 'MNC1H5LC8W',
      tipo: 'object',
      campos: [
        {
          id: 'LMG5HTH5M4',
          tipo: 'string',
          campos: [],
          nombre: 'EsValido',
          titulo: 'EsValido',
          requerido: true,
        },
        {
          id: '2NKP0T8T0N',
          tipo: 'string',
          campos: [],
          nombre: 'Mensaje',
          titulo: 'Mensaje',
          requerido: true,
        },
        {
          id: 'J40ZBUK1ZD',
          tipo: 'string',
          campos: [],
          nombre: 'TipoMensaje',
          titulo: 'TipoMensaje',
          requerido: true,
        },
        {
          id: 'S8IN0NZTFK',
          tipo: 'string',
          campos: [],
          nombre: 'CodigoRespuesta',
          titulo: 'CodigoRespuesta',
          requerido: true,
        },
        {
          id: 'J19BE6CZ0F',
          tipo: 'string',
          campos: [],
          nombre: 'CodigoUnico',
          titulo: 'CodigoUnico',
          requerido: true,
        },
        {
          id: '4ZB6IUZ391',
          tipo: 'string',
          campos: [],
          nombre: 'DescripcionRespuesta',
          titulo: 'DescripcionRespuesta',
          requerido: true,
        },
        {
          id: '8XOBQ6RHDC',
          tipo: 'string',
          campos: [],
          nombre: 'ContrastacionEnFormatoJson',
          titulo: 'ContrastacionEnFormatoJson',
          requerido: true,
        },
      ],
      nombre: 'datos',
      titulo: 'Datos',
      requerido: true,
    },
  ],
  respuestaPeticion: {
    finalizado: true,
    datos: {
      CodigoRespuesta: '2',
    },
  },
  configuracion: {
    evaluarRespuesta: true,
    evaluador: {
      mapeoConfig: [
        {
          origen: 'datos.CodigoRespuesta',
          destino: 'codigo',
        },
      ],
      expresion: 'codigo == "2"',
    },
    accion: {
      icono: 'ic:baseline-fingerprint',
      titulo: 'VERIFICAR CON SEGIP',
    },
    mensajes: {
      error:
        'Los datos proporcionados no corresponden a una persona en los registros del SEGIP',
      exito:
        'Los datos de la persona se han validado correctamente con el registro en SEGIP',
    },
  },
  idEntidad: idEntidad,
})
