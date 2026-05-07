import { FormularioService } from '@/application/entidad/service/formulario.service'
import { NodoTipo } from '@/application/flujo/constant'
import { Nodo } from '@/application/flujo/entity'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { Test, TestingModule } from '@nestjs/testing'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import { CertificadoMapper } from './certificado-mapper'

const nodoMock = new Nodo({
  nombre: 'Evaluar condición',
  tipo: NodoTipo.CERTIFICADO,
  configuracion: {
    qr: {
      informacionAdicional: [
        {
          origen: 'ABC.MNO.codigoPostal',
          estatico: false,
          destino: 'codigoPostal',
        },
      ],
    },
    mapeoConfig: [
      {
        origen: 'XYZ.persona.nombre',
        estatico: false,
        destino: 'A0CMQCG68H.nombre',
      },
      {
        origen: 'XYZ.documento',
        estatico: false,
        destino: 'A0CMQCG68H.documento',
      },
      {
        origen: 'MNO.unidad',
        estatico: false,
        destino: 'A0CMQCG68H.unidad',
      },
    ],
  },
})

const certificadoMock = {
  id: '0001',
  versionMayor: 1,
  versionMenor: 0,
  nombre: 'CERTIFICADO DE PRUEBA',
  descripcion: '',
  codigo: 'KADSFUG',
  codigoFormulario: 'CERT110',
  tipo: 'CERTIFICADO',
  cite: 'MINEDU/CERT110',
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
    nombre: 'CERTIFICADO DE PRUEBA',
    codigoFormulario: 'CERT0001',
    tipo: 'CERTIFICADO',
    cite: 'CERT0001',
    vigencia: {
      anos: 0,
      meses: 1,
      dias: 0,
    },
    encabezado: {
      nombre: '0AILVI5JZV',
      icono: 'solar:card-bold-duotone',
      tipo: 'encabezado',
      titulo: 'Encabezado',
      descripcion: '',
      componente: 'encabezado',
      mostrarEncabezado: false,
      estructura: [
        {
          id: 'VZR9YHF60G',
          tipo: 'titulo',
          filas: 1,
          nombre: 'titulo',
          titulo: 'Título',
          columnas: 9,
          categoria: 'presentador',
          requerido: false,
          valorDefecto:
            '<h1 style="text-align: center">CERTIFICADO DE PRUEBA</h1>',
          deshabilitado: false,
        },
        {
          id: 'XIUSM5LA8U',
          tipo: 'qr',
          filas: 1,
          icono: 'solar:qr-code-bold-duotone',
          nombre: 'qr',
          titulo: 'QR',
          columnas: 3,
          qrConfig: {
            dimension: 200,
            alineacion: 'center',
          },
          categoria: 'presentador',
          requerido: true,
          deshabilitado: false,
        },
      ],
      acciones: [],
      id: '0AILVI5JZV',
    },
    cuerpo: {
      nombre: 'C3RT1F1C4D0',
      tipo: 'seccion',
      componentes: [
        {
          nombre: 'A0CMQCG68H',
          icono: 'solar:text-field-focus-bold-duotone',
          tipo: 'texto-enriquecido',
          titulo: 'Datos del certificado',
          descripcion: '',
          componente: 'datosCertificado',
          mostrarEncabezado: false,
          estructura: [
            {
              id: '8W0IRO6KCQ',
              nombre: 'nombre',
              tipo: 'contexto',
              titulo: 'nombre',
              requerido: true,
              deshabilitado: true,
              valorDefecto: '',
              columnas: 12,
              categoria: 'contexto',
            },
            {
              id: 'MAUPDQU8IQ',
              nombre: 'documento',
              tipo: 'contexto',
              titulo: 'documento',
              requerido: true,
              deshabilitado: true,
              valorDefecto: '',
              columnas: 12,
              categoria: 'contexto',
            },
            {
              id: '9J6SMUMIST',
              nombre: 'unidad',
              tipo: 'contexto',
              titulo: 'unidad',
              requerido: true,
              deshabilitado: true,
              valorDefecto: '',
              columnas: 12,
              categoria: 'contexto',
            },
          ],
          acciones: [],
          id: 'A0CMQCG68H',
          valorDefecto:
            '<p>LA <span class="mention-class" data-type="mention" data-id="{unidad}}">{{unidad}}</span> CERTIFICA AL SEÑOR/A <span class="mention-class" data-type="mention" data-id="{nombre}}">{{nombre}}</span> CON EL DOCUMENTO DE IDENTIDAD <span class="mention-class" data-type="mention" data-id="{documento}}">{{documento}}</span> QUE NO TIENE PENDIENTES, POR TANTO PUEDE REALIZAR LAS OPERACIONES CORRESPONDIENTES.</p>',
        },
      ],
      multiple: false,
    },
    piePagina: null,
    parametricas: [],
    codigo: 'K0B7YRJB76C8',
    versionMayor: 1,
    versionMenor: 0,
  },
}

describe('CertificadoMapper', () => {
  let service: CertificadoMapper
  let formularioService: jest.Mocked<FormularioService>

  const nodoCertificado = nodoMock

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CertificadoMapper,
        {
          provide: FormularioService,
          useValue: {
            obtenerFormularioPorId: jest.fn(),
          },
        },
        {
          provide: TramiteArchivoService,
          useValue: {},
        },
        {
          provide: IOPService,
          useValue: {},
        },
      ],
    }).compile()

    service = module.get<CertificadoMapper>(CertificadoMapper)
    formularioService = module.get(FormularioService)
  })

  describe('obtenerCodigosOrigenes', () => {
    it('debería retornar una lista de códigos de nodos anteriores', () => {
      const result = service.obtenerCodigosOrigenes(nodoCertificado)
      expect(result).toEqual(['XYZ', 'MNO', 'ABC'])
    })
  })

  describe('obtenerDatosEntrada', () => {
    it('debería retornar un objeto con los datos de entrada para el nodo', async () => {
      formularioService.obtenerFormularioPorId.mockResolvedValue(
        certificadoMock
      )

      const datosOrigen = {
        ABC: {
          MNO: {
            codigoPostal: 'CP-100',
          },
        },
        XYZ: {
          documento: '12345678',
          persona: {
            nombre: 'Ana Torrez',
          },
        },
        MNO: { unidad: 'AGETIC' },
      }
      const result = await service.obtenerDatosEntrada(
        nodoCertificado,
        datosOrigen
      )

      const resultadoEsperado = {
        certificadoDetalle: {
          A0CMQCG68H: {
            componente: '',
            multiple: false,
            tipo: '',
            valores: [
              {
                nombre: 'Ana Torrez',
                documento: '12345678',
                unidad: 'AGETIC',
              },
            ],
          },
        },
        infoAdicionalQr: {
          codigoPostal: 'CP-100',
        },
      }
      expect(result).toEqual(resultadoEsperado)
    })
  })

  describe('obtenerDatosSalida', () => {
    it('debería retornar un objeto vacio', async () => {
      const result = await service.obtenerDatosSalida()
      expect(result).toEqual({})
    })
  })
})
