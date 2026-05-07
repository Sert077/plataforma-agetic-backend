import { FormularioService } from '@/application/entidad/service/formulario.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { CODIGO_SESION_SOLICITANTE } from '@/common/constants'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { Test, TestingModule } from '@nestjs/testing'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import { FormularioMapper } from './formulario-mapper'

const nodoMock = new Nodo({
  nombre: 'Evaluar condición',
  tipo: NodoTipo.FORM,
  configuracion: {
    mapeoConfig: [
      {
        origen: 'SEP.persona.telefono',
        estatico: false,
        destino: 'Y1Z99CPNNU.ssndtTelefono',
      },
    ],
  },
})

const formularioMock = {
  id: '0001',
  versionMayor: 1,
  versionMenor: 0,
  nombre: 'Formulario con datos de sesión',
  descripcion: '',
  codigo: 'KADSFUG',
  codigoFormulario: 'FORM110',
  tipo: 'FORMULARIO',
  cite: 'MINEDU/FORM110',
  vigencia: {
    anos: 0,
    meses: 0,
    dias: 0,
  },
  idEntidad: '0002',
  servicios: [],
  estado: 'PUBLICADO',
  repetirEncabezado: false,
  metadata: {},
  contenedor: {
    nombre: 'FORMULARIO USUARIO',
    codigoFormulario: 'FORM0001',
    tipo: 'FORMULARIO',
    cite: 'FORM0001',
    vigencia: {
      anos: 0,
      meses: 0,
      dias: 0,
    },
    encabezado: null,
    cuerpo: {
      nombre: 'F07MUL4710',
      tipo: 'seccion',
      componentes: [
        {
          id: '1cca0483-9959-4ed5-94b8-ca72ecbbe7ed',
          tipo: 'objeto',
          icono: 'solar:user-bold-duotone',
          nombre: 'Y1Z99CPNNU',
          titulo: 'Datos del solicitante',
          acciones: [],
          componente: 'datosSolicitante',
          estructura: [
            {
              id: 'A0XY039JCZ',
              tipo: 'seleccion',
              nombre: 'ssndtTipoDocumento',
              titulo: 'Tipo de documento',
              ejemplo: '',
              columnas: 6,
              categoria: 'seleccionable',
              condicion: [],
              requerido: true,
              visibilidad: {},
              valorDefecto: '',
              deshabilitado: true,
              seleccionConfig: {
                multiple: false,
                opciones: [
                  {
                    nombre: 'CI',
                    titulo: 'Cédula de identidad',
                  },
                  {
                    nombre: 'CIE',
                    titulo: 'Cédula de identidad extranjero',
                  },
                ],
                componente: 'radio-simple',
                disposicion: 'horizontal',
                fuenteDatos: 'estatico',
              },
            },
            {
              id: 'U5I4YF5RN2',
              tipo: 'texto',
              nombre: 'ssndtNroDocumento',
              titulo: 'Nro. documento',
              ejemplo: '',
              columnas: 6,
              categoria: 'entrada',
              requerido: true,
              mayusculas: true,
              validacion: {
                tipo: 'nroDocumento',
                maximo: 255,
                minimo: 0,
              },
              informacion:
                'Si tu número de documento cuenta con un complemento, añade el mismo a continuación del número de documento precedido por un guión. Ej. 502512-1K',
              visibilidad: {},
              deshabilitado: true,
            },
            {
              id: 'YJXUW9IHXJ',
              tipo: 'texto',
              nombre: 'ssndtNombres',
              titulo: 'Nombres',
              ejemplo: '',
              columnas: 12,
              categoria: 'entrada',
              requerido: true,
              mayusculas: true,
              validacion: {
                tipo: 'alfanumerico',
                maximo: 255,
                minimo: 0,
              },
              visibilidad: {},
              deshabilitado: true,
            },
            {
              id: 'GEEV6G310P',
              tipo: 'texto',
              nombre: 'ssndtPrimerApellido',
              titulo: 'Primer apellido',
              ejemplo: '',
              columnas: 6,
              categoria: 'entrada',
              requerido: false,
              mayusculas: true,
              validacion: {
                tipo: 'alfanumerico',
                maximo: 255,
                minimo: 0,
              },
              visibilidad: {},
              deshabilitado: true,
            },
            {
              id: 'I670HEK1EX',
              tipo: 'texto',
              nombre: 'ssndtSegundoApellido',
              titulo: 'Segundo apellido',
              ejemplo: '',
              columnas: 6,
              categoria: 'entrada',
              requerido: false,
              mayusculas: true,
              validacion: {
                tipo: 'alfanumerico',
                maximo: 255,
                minimo: 0,
              },
              visibilidad: {},
              deshabilitado: true,
            },
            {
              id: 'OWGATSJKA4',
              tipo: 'fecha',
              nombre: 'ssndtFechaNacimiento',
              titulo: 'Fecha de nacimiento',
              ejemplo: '',
              columnas: 6,
              categoria: 'entrada',
              requerido: true,
              validacion: {
                tipo: 'fecha',
                config: {
                  nombre: 'rangoEdades',
                  edadMax: 150,
                  edadMin: 18,
                },
              },
              visibilidad: {},
              valorDefecto: '',
              deshabilitado: true,
            },
            {
              id: '3IP66F65L1',
              tipo: 'seleccion',
              nombre: 'ssndtGenero',
              titulo: 'Genero',
              ejemplo: '',
              columnas: 6,
              categoria: 'seleccionable',
              condicion: [],
              requerido: true,
              visibilidad: {},
              valorDefecto: '',
              deshabilitado: false,
              seleccionConfig: {
                multiple: false,
                opciones: [
                  {
                    nombre: 'F',
                    titulo: 'Femenino',
                  },
                  {
                    nombre: 'M',
                    titulo: 'Masculino',
                  },
                ],
                componente: 'seleccion-simple',
                disposicion: 'horizontal',
                fuenteDatos: 'estatico',
              },
            },
            {
              id: '6MWL3RKCTF',
              tipo: 'texto',
              nombre: 'ssndtCorreo',
              titulo: 'Correo',
              ejemplo: '',
              columnas: 6,
              categoria: 'entrada',
              requerido: false,
              mayusculas: false,
              validacion: {
                tipo: 'email',
                maximo: 255,
                minimo: 0,
              },
              visibilidad: {},
              deshabilitado: false,
            },
            {
              id: 'CWKZFCAWZF',
              tipo: 'texto',
              nombre: 'ssndtTelefono',
              titulo: 'Teléfono',
              ejemplo: '',
              columnas: 6,
              categoria: 'entrada',
              requerido: false,
              mayusculas: true,
              validacion: {
                tipo: 'personalizado',
                config: {
                  regex: '^\\+?\\d{1,3}[-\\s]?\\d{4,14}$',
                  mensaje: 'No es un teléfono válido',
                },
                maximo: 255,
                minimo: 0,
              },
              visibilidad: {},
              deshabilitado: false,
            },
          ],
          datosSesion: 'solicitante',
          descripcion: '',
          mostrarEncabezado: true,
        },
      ],
      multiple: false,
    },
    piePagina: null,
    parametricas: [],
    codigo: '65QS9JSSSZU9',
    versionMayor: 1,
    versionMenor: 0,
  },
}

describe('FormularioMapper', () => {
  let service: FormularioMapper
  let formularioService: jest.Mocked<FormularioService>
  let tramiteArchivoService: jest.Mocked<TramiteArchivoService>

  const nodoForm = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FormularioMapper,
        {
          provide: FormularioService,
          useValue: {
            obtenerFormularioPorId: jest.fn(),
          },
        },
        {
          provide: TramiteArchivoService,
          useValue: {
            obtenerFormDetallePorIdTramitePaso: jest.fn(),
          },
        },
        {
          provide: IOPService,
          useValue: {},
        },
      ],
    }).compile()

    service = module.get<FormularioMapper>(FormularioMapper)
    formularioService = module.get(FormularioService)
    tramiteArchivoService = module.get(TramiteArchivoService)
  })

  describe('obtenerCodigosOrigenes', () => {
    it('debería retornar una lista de códigos de nodos anteriores', () => {
      const result = service.obtenerCodigosOrigenes(nodoForm)
      expect(result).toEqual(['SEP'])
    })
  })

  describe('obtenerDatosEntrada', () => {
    it('debería retornar un objeto con los datos de entrada para el nodo', async () => {
      formularioService.obtenerFormularioPorId.mockResolvedValue(formularioMock)

      const datosOrigen = {
        [CODIGO_SESION_SOLICITANTE]: {
          ssndtTipoDocumento: 'CIE::Cedula de identidad extranjero',
          ssndtNroDocumento: '12345678',
          ssndtNombres: 'Juan',
          ssndtPrimerApellido: 'Perez',
          ssndtSegundoApellido: 'Lopez',
          ssndtFechaNacimiento: '2000-01-01',
          ssndtGenero: 'M::Masculino',
        },
        SEP: { persona: { telefono: '+1234567890' } },
      }
      const result = await service.obtenerDatosEntrada(nodoForm, datosOrigen)

      const resultadoEsperado = {
        formularioDetalle: {
          Y1Z99CPNNU: {
            componente: '',
            multiple: false,
            tipo: '',
            valores: [
              {
                ssndtTipoDocumento: 'CIE::Cedula de identidad extranjero',
                ssndtNroDocumento: '12345678',
                ssndtNombres: 'Juan',
                ssndtPrimerApellido: 'Perez',
                ssndtSegundoApellido: 'Lopez',
                ssndtFechaNacimiento: '2000-01-01',
                ssndtGenero: 'M::Masculino',
                ssndtTelefono: '+1234567890',
              },
            ],
          },
        },
        integridadFormDetalle: {
          Y1Z99CPNNU: {
            camposDeshabilitados: [
              'ssndtTipoDocumento',
              'ssndtNroDocumento',
              'ssndtNombres',
              'ssndtPrimerApellido',
              'ssndtSegundoApellido',
              'ssndtFechaNacimiento',
            ],
            componente: 'datosSolicitante',
            hash: '3cb823e4fb13c67c0f10b7c05e54f1fbd140de1af634a3990ff82bb3f079aa6b',
            tipo: 'objeto',
          },
        },
      }
      expect(result).toEqual(resultadoEsperado)
    })
  })

  describe('obtenerDatosSalida', () => {
    it('debería retornar un objeto con datos de salida', async () => {
      const formDetalle = {
        Y1Z99CPNNU: {
          componente: 'persona',
          multiple: false,
          tipo: 'objeto',
          valores: [
            {
              nroDocumento: '12345678',
              nombreCompleto: 'Juan Perez Torrez',
            },
          ],
        },
      }
      tramiteArchivoService.obtenerFormDetallePorIdTramitePaso.mockResolvedValue(
        formDetalle
      )

      const result = await service.obtenerDatosSalida('0001')

      const resultadoEsperado = {
        Y1Z99CPNNU: {
          nroDocumento: '12345678',
          nombreCompleto: 'Juan Perez Torrez',
        },
      }
      expect(result).toEqual(resultadoEsperado)
    })
  })
})
