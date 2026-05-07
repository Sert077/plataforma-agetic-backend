import {
  Archivo,
  Cierre,
  Credencial,
  Entidad,
  Formulario,
} from '@/application/entidad/entity'
import { ArchivoService } from '@/application/entidad/service/archivo.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { NodoTipo, TipoFirma } from '@/application/flujo/constant'
import { Conexion, Nodo } from '@/application/flujo/entity'
import { TramiteArchivo } from '@/application/tramite/entity/tramite-archivo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { Tramite } from '@/application/tramite/entity/tramite.entity'
import {
  ESTADO_EDITABLE_INICIAL,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { socktService } from '@/core/events/service/socket.service'
import { FirmadorService } from '@/core/external-services/firmador/firmador.service'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import {
  ConfirmacionQRResult,
  CuerpoQRDto,
  ExitoQR,
} from '@/core/external-services/qr-documentos-digitales/qr.dto'
import { QRService } from '@/core/external-services/qr-documentos-digitales/qr.service'
import { ConfigService } from '@nestjs/config'
import { Test, TestingModule } from '@nestjs/testing'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { CertificacionPasoStrategy } from './certificado-motor.strategy'
import { MapperService } from '../../mapper/mapper.service'
import { Usuario } from '@/core/usuario/entity/usuario.entity'
import { Persona } from '@/core/usuario/entity/persona.entity'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { TipoTramiteArchivoEnum } from '@/application/tramite/constants'
import { TramiteEntidad } from '@/application/tramite/entity/tramite-entidad.entity'
import { qrBase64 } from '@/templates/img/qrBase64'
import { UtilService } from '@/common/lib/util.service'
import { AesEncryptService } from '@/common/lib/encrypt.service'

describe('CertificacionPasoStrategy', () => {
  let service: CertificacionPasoStrategy
  let mapperService: jest.Mocked<MapperService>
  let formularioService: jest.Mocked<FormularioService>
  let qrService: jest.Mocked<QRService>
  let credencialService: jest.Mocked<CredencialService>
  let firmadorService: jest.Mocked<FirmadorService>
  let configService: jest.Mocked<ConfigService>
  let tramiteArchivoService: jest.Mocked<TramiteArchivoService>
  let archivoService: jest.Mocked<ArchivoService>
  let tramitePasoService: jest.Mocked<TramitePasoService>
  let minioFileService: jest.Mocked<FileMinIOService>
  let asignacionAgenciaService: jest.Mocked<AsignacionAgenciaService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CertificacionPasoStrategy,
        {
          provide: FormularioService,
          useValue: {
            obtenerAtributosPorId: jest.fn(),
            obtenerPorId: jest.fn(),
            obtenerCertificadoPdf: jest.fn(),
          },
        },
        {
          provide: QRService,
          useValue: {
            renovarAccessToken: jest.fn(),
            generarQR: jest.fn(),
            confirmacionQR: jest.fn(),
          },
        },
        {
          provide: CredencialService,
          useValue: {
            obtenerCredencialPorIdYEntidad: jest.fn(),
          },
        },
        {
          provide: FirmadorService,
          useValue: {
            firmarPdf: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: TramiteArchivoService,
          useValue: {
            crear: jest.fn(),
            obtenerArchivosDetalleDeUnTramitePaso: jest.fn(),
            obtenerFormDetallePorIdTramitePaso: jest.fn(),
            guardarFormDetalle: jest.fn(),
          },
        },
        {
          provide: ArchivoService,
          useValue: {
            obtenerMarcaAguaPorEntidad: jest.fn(),
            obtener: jest.fn(),
          },
        },
        {
          provide: TramitePasoService,
          useValue: {
            crear: jest.fn(),
            actualizar: jest.fn(),
            obtenerPorId: jest.fn(),
            generarCitePaso: jest.fn(),
          },
        },
        {
          provide: IOPService,
          useValue: {
            crear: jest.fn(),
          },
        },
        {
          provide: FileMinIOService,
          useValue: {
            obtenerArchivoEncriptado: jest.fn(),
            guardarArchivoEncriptado: jest.fn(),
          },
        },

        {
          provide: MapperService,
          useValue: {
            obtenerDatosEntrada: jest.fn(),
          },
        },
        {
          provide: AsignacionAgenciaService,
          useValue: {
            obtenerAsignaciones: jest.fn(),
          },
        },
        {
          provide: socktService,
          useValue: {
            emitir: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<CertificacionPasoStrategy>(CertificacionPasoStrategy)
    tramitePasoService = module.get(TramitePasoService)
    mapperService = module.get(MapperService)
    tramiteArchivoService = module.get(TramiteArchivoService)
    formularioService = module.get(FormularioService)
    qrService = module.get(QRService)
    credencialService = module.get(CredencialService)
    firmadorService = module.get(FirmadorService)
    configService = module.get(ConfigService)
    archivoService = module.get(ArchivoService)
    minioFileService = module.get(FileMinIOService)
    asignacionAgenciaService = module.get(AsignacionAgenciaService)
  })

  describe('crearTramitePaso', () => {
    it('debería retornar un paso de trámite', async () => {
      const idNodo = '0001'
      const idTramiteCertificacion = '0002'
      const tramitePaso = new TramitePaso({
        id: idNodo,
        idTramiteCertificacion,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
      })
      tramitePasoService.crear.mockResolvedValue(tramitePaso)

      const result = await service.crearTramitePaso(
        idNodo,
        idTramiteCertificacion
      )

      expect(result).toEqual(tramitePaso)
    })
  })

  describe('ejecutarNodo', () => {
    it('debería retornar true si se genera el certificado y se firma por software', async () => {
      const nodoCertificado = new Nodo({
        nombre: 'Generar certificado',
        tipo: NodoTipo.CERTIFICADO,
        configuracion: {
          selloAgua: true,
          firma: {
            tipoFirma: TipoFirma.CERTIFICADO,
            certificado: 'c0001',
          },
          qr: {
            enlace: true,
            informacionAdicional: [],
          },
          mapeoConfig: [
            {
              origen: 'XYZ.persona.nombre',
              estatico: false,
              destino: 'A0CMQCG68H.nombre',
            },
          ],
        },
        idRecurso: 'c0001',
      })
      const formulario = {
        ...new Formulario({ nombre: 'Certificación' }),
        versionMayor: 1,
        vesionMenor: 0,
        repetirEncabezado: false,
        vigencia: {
          anos: 0,
          meses: 0,
          dias: 15,
        },
        contenedor: {},
      }
      const cite = 'MINEDU/FHDK2D/2025'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        usuario: new Usuario({
          id: 'us0001',
          persona: new Persona({
            nombres: 'JUAN',
            primerApellido: 'PEREZ',
            segundoApellido: 'LOPEZ',
            tipoDocumento: 'DNI',
            nroDocumento: '12345678',
          }),
        }),
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Certificación',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [new Cierre({ idRaiz: 'r0001' })],
          }),
          idEntidad: 'e0001',
        }),
        idUsuarioSolicitante: 'us0001',
      })
      const idTramitePaso = 'tp0001'
      const datosEntrada = {
        certificadoDetalle: {
          Y1Z99CPNNU: {
            componente: 'personaNatural',
            multiple: false,
            tipo: 'objeto',
            valores: [
              {
                ssndtNroDocumento: '12345678',
                ssndtNombres: 'Juan',
                ssndtPrimerApellido: 'Perez',
                ssndtSegundoApellido: 'Lopez',
              },
            ],
          },
        },
        infoAdicionalQr: {},
      }
      const accessTokenRenovado = 'accessTokenRenovado'
      const exitoQr: ExitoQR = { qrImagen: 'qrBase64' }
      const archivo = new Archivo({ id: 'a0001', idEntidad: 'e0001' })
      const marcaAgua = {
        id: 'ma0001',
        base64: 'marcaAguaBase64',
        type: 'application/png',
        originalname: 'logo.png',
        typefile: 'png',
      }
      const certificadoPdf = {
        base64: 'certificadoBase64',
        type: 'application/pdf',
        originalname: 'certificado.pdf',
        typefile: 'pdf',
      }
      const credencial = new Credencial({
        id: 'c0001',
        contrasena: 'contrasena',
      })
      const bucketName = 'archivos'
      const certificadoBase64Firmado = 'certificadoFirmadoBase64'
      const minioResponse = {
        estado: true,
        hash: 'hashCertificado',
        mensaje: 'Finalizado con exito.',
      }
      const configuracionQRRes: ConfirmacionQRResult = {
        finalizado: true,
        mensaje: 'Finalizado con exito.',
        datos: {
          codigoTransaccion: 'ct0001',
        },
      }
      const metadata = {
        idEntidad: tramiteCertificacion.tramite.idEntidad,
        qrImage: exitoQr.qrImagen,
        marcaAgua: {
          base64Image: marcaAgua.base64,
          width: 400,
          height: 400,
          opacity: 0.1,
        },
        vistaPrevia: false,
        esTest: false,
      }
      formularioService.obtenerPorId.mockResolvedValue(formulario)
      tramitePasoService.generarCitePaso.mockResolvedValue(cite)
      tramitePasoService.actualizar.mockResolvedValue({
        id: idTramitePaso,
      })
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      qrService.renovarAccessToken.mockResolvedValue(accessTokenRenovado)
      qrService.generarQR.mockResolvedValue(exitoQr)
      archivoService.obtenerMarcaAguaPorEntidad.mockResolvedValue(archivo)
      archivoService.obtener.mockResolvedValue(marcaAgua)
      formularioService.obtenerCertificadoPdf.mockResolvedValue(certificadoPdf)
      credencialService.obtenerCredencialPorIdYEntidad.mockResolvedValue(
        credencial
      )
      configService.get.mockReturnValue(bucketName)
      minioFileService.obtenerArchivoEncriptado.mockResolvedValue(
        certificadoPdf.base64
      )
      firmadorService.firmarPdf.mockResolvedValue(certificadoBase64Firmado)
      minioFileService.guardarArchivoEncriptado.mockResolvedValue(minioResponse)
      tramiteArchivoService.crear.mockResolvedValue({} as TramiteArchivo)
      qrService.confirmacionQR.mockResolvedValue(configuracionQRRes)
      tramitePasoService.actualizar.mockResolvedValue({ id: idTramitePaso })
      jest.spyOn(UtilService, 'validarCertificadoP12').mockReturnValue(true)
      jest.spyOn(AesEncryptService, 'decrypt').mockReturnValue('contrasena')

      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoCertificado,
        tramiteCertificacion
      )

      const entradaEsperadaCrearQR: CuerpoQRDto = expect.objectContaining({
        accessToken: accessTokenRenovado,
        mostrarEnlace: nodoCertificado.configuracion.qr?.enlace,
        codigoTransaccion: expect.any(String),
        documentoDigital: expect.objectContaining({
          codigoDocumento: cite,
          nombreDocumento: tramiteCertificacion.tramite.nombre,
          validez: expect.objectContaining({
            fechaEmision: expect.any(String),
            fechaExpiracion: expect.any(String),
          }),
          titulares: [
            {
              nombreCompleto: 'JUAN PEREZ LOPEZ',
              tipoDocumento: 'DNI',
              numeroDocumento: '12345678',
              rol: 'SOLICITANTE',
            },
          ],
        }),
      })
      const entradaEsperadaCrearArchivo = expect.objectContaining({
        id: expect.any(String),
        hash: minioResponse.hash,
        idEntidad:
          tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
        idTramiteCertificacion: tramiteCertificacion.id,
        idTramitePaso: idTramitePaso,
        tipo: TipoTramiteArchivoEnum.CERTIFICADO,
        nombre: `${formulario.nombre}.pdf`,
        metadata: {
          codigoTransaccion: expect.any(String),
        },
        firmado: true,
      })
      expect(formularioService.obtenerPorId).toHaveBeenCalled()
      expect(tramitePasoService.generarCitePaso).toHaveBeenCalled()
      expect(tramitePasoService.actualizar).toHaveBeenCalled()
      expect(mapperService.obtenerDatosEntrada).toHaveBeenCalled()
      expect(qrService.renovarAccessToken).toHaveBeenCalled()
      expect(qrService.generarQR).toHaveBeenCalledWith(entradaEsperadaCrearQR)
      expect(archivoService.obtenerMarcaAguaPorEntidad).toHaveBeenCalled()
      expect(archivoService.obtener).toHaveBeenCalled()
      expect(formularioService.obtenerCertificadoPdf).toHaveBeenCalledWith(
        nodoCertificado.idRecurso,
        datosEntrada.certificadoDetalle,
        metadata,
        cite,
        undefined
      )
      expect(
        credencialService.obtenerCredencialPorIdYEntidad
      ).toHaveBeenCalled()
      expect(minioFileService.obtenerArchivoEncriptado).toHaveBeenCalled()
      expect(firmadorService.firmarPdf).toHaveBeenCalledWith({
        archivoBase64: certificadoPdf.base64,
        certificadoBase64: certificadoPdf.base64,
        certificadoPassword: credencial.contrasena,
      })
      expect(minioFileService.guardarArchivoEncriptado).toHaveBeenCalled()
      expect(tramiteArchivoService.crear).toHaveBeenCalledWith(
        entradaEsperadaCrearArchivo,
        USUARIO_SISTEMA,
        undefined
      )
      expect(qrService.confirmacionQR).toHaveBeenCalled()

      expect(result).toBeTruthy()
    })

    it('debería retornar false si se genera el certificado y se firma por token', async () => {
      const nodoCertificado = new Nodo({
        nombre: 'Generar certificado',
        tipo: NodoTipo.CERTIFICADO,
        configuracion: {
          selloAgua: false,
          firma: {
            tipoFirma: TipoFirma.TOKEN,
            idGrupo: 'g0001',
          },
          qr: {
            enlace: true,
            informacionAdicional: [],
          },
          mapeoConfig: [
            {
              origen: 'XYZ.persona.nombre',
              estatico: false,
              destino: 'A0CMQCG68H.nombre',
            },
          ],
        },
        idRecurso: 'c0001',
      })
      const formulario = {
        ...new Formulario({ nombre: 'Certificación' }),
        versionMayor: 1,
        vesionMenor: 0,
        repetirEncabezado: false,
        vigencia: {
          anos: 0,
          meses: 0,
          dias: 15,
        },
        contenedor: {},
      }
      const cite = 'MINEDU/FHDK2D/2025'
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        usuario: new Usuario({
          id: 'us0001',
          persona: new Persona({
            nombres: 'JUAN',
            primerApellido: 'PEREZ',
            segundoApellido: 'LOPEZ',
            tipoDocumento: 'DNI',
            nroDocumento: '12345678',
          }),
        }),
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Certificación',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [new Cierre({ idRaiz: 'r0001' })],
          }),
          idEntidad: 'e0001',
        }),
        idUsuarioSolicitante: 'us0001',
      })
      const idTramitePaso = 'tp0001'
      const datosEntrada = {
        certificadoDetalle: {
          Y1Z99CPNNU: {
            componente: 'personaNatural',
            multiple: false,
            tipo: 'objeto',
            valores: [
              {
                ssndtNroDocumento: '12345678',
                ssndtNombres: 'Juan',
                ssndtPrimerApellido: 'Perez',
                ssndtSegundoApellido: 'Lopez',
              },
            ],
          },
        },
        infoAdicionalQr: {},
      }
      const accessTokenRenovado = 'accessTokenRenovado'
      const exitoQr: ExitoQR = { qrImagen: 'qrBase64' }
      const archivo = new Archivo({ id: 'a0001', idEntidad: 'e0001' })
      const marcaAgua = {
        id: 'ma0001',
        base64: 'marcaAguaBase64',
        type: 'application/png',
        originalname: 'logo.png',
        typefile: 'png',
      }
      const certificadoPdf = {
        base64: 'certificadoBase64',
        type: 'application/pdf',
        originalname: 'certificado.pdf',
        typefile: 'pdf',
      }
      const minioResponse = {
        estado: true,
        hash: 'hashCertificado',
        mensaje: 'Finalizado con exito.',
      }
      const metadata = {
        idEntidad: tramiteCertificacion.tramite.idEntidad,
        qrImage: exitoQr.qrImagen,
        marcaAgua: undefined,
        vistaPrevia: false,
        esTest: false,
      }
      const agencias = [
        new TramiteEntidad({
          idEntidad: 'a0001',
        }),
      ]
      formularioService.obtenerPorId.mockResolvedValue(formulario)
      tramitePasoService.generarCitePaso.mockResolvedValue(cite)
      tramitePasoService.actualizar.mockResolvedValue({
        id: idTramitePaso,
      })
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      qrService.renovarAccessToken.mockResolvedValue(accessTokenRenovado)
      qrService.generarQR.mockResolvedValue(exitoQr)
      archivoService.obtenerMarcaAguaPorEntidad.mockResolvedValue(archivo)
      archivoService.obtener.mockResolvedValue(marcaAgua)
      formularioService.obtenerCertificadoPdf.mockResolvedValue(certificadoPdf)
      minioFileService.guardarArchivoEncriptado.mockResolvedValue(minioResponse)
      tramiteArchivoService.crear.mockResolvedValue({} as TramiteArchivo)
      asignacionAgenciaService.obtenerAsignaciones.mockResolvedValue(agencias)
      tramitePasoService.actualizar.mockResolvedValue({ id: idTramitePaso })

      const result = await service.ejecutarNodo(
        idTramitePaso,
        nodoCertificado,
        tramiteCertificacion
      )

      const entradaEsperadaCrearQR: CuerpoQRDto = expect.objectContaining({
        accessToken: accessTokenRenovado,
        mostrarEnlace: nodoCertificado.configuracion.qr?.enlace,
        codigoTransaccion: expect.any(String),
        documentoDigital: expect.objectContaining({
          codigoDocumento: cite,
          nombreDocumento: tramiteCertificacion.tramite.nombre,
          validez: expect.objectContaining({
            fechaEmision: expect.any(String),
            fechaExpiracion: expect.any(String),
          }),
          titulares: [
            {
              nombreCompleto: 'JUAN PEREZ LOPEZ',
              tipoDocumento: 'DNI',
              numeroDocumento: '12345678',
              rol: 'SOLICITANTE',
            },
          ],
        }),
      })
      const entradaEsperadaCrearArchivo = expect.objectContaining({
        id: expect.any(String),
        hash: minioResponse.hash,
        idEntidad:
          tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
        idTramiteCertificacion: tramiteCertificacion.id,
        idTramitePaso: idTramitePaso,
        tipo: TipoTramiteArchivoEnum.CERTIFICADO,
        nombre: `${formulario.nombre}.pdf`,
        metadata: {
          codigoTransaccion: expect.any(String),
        },
        firmado: false,
      })
      expect(formularioService.obtenerPorId).toHaveBeenCalled()
      expect(tramitePasoService.generarCitePaso).toHaveBeenCalled()
      expect(tramitePasoService.actualizar).toHaveBeenCalled()
      expect(mapperService.obtenerDatosEntrada).toHaveBeenCalled()
      expect(qrService.renovarAccessToken).toHaveBeenCalled()
      expect(qrService.generarQR).toHaveBeenCalledWith(entradaEsperadaCrearQR)
      expect(archivoService.obtenerMarcaAguaPorEntidad).toHaveBeenCalled()
      expect(archivoService.obtener).toHaveBeenCalled()
      expect(formularioService.obtenerCertificadoPdf).toHaveBeenCalledWith(
        nodoCertificado.idRecurso,
        datosEntrada.certificadoDetalle,
        metadata,
        cite,
        undefined
      )
      expect(minioFileService.guardarArchivoEncriptado).toHaveBeenCalled()
      expect(tramiteArchivoService.crear).toHaveBeenCalledWith(
        entradaEsperadaCrearArchivo,
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeFalsy()
    })
  })

  describe('obtenerIdNodoSiguiente', () => {
    it('debería retornar el id del nodo siguiente', async () => {
      const conexiones: Conexion[] = [
        new Conexion({
          id: '0005',
          destino: 'N005',
          tipo: 'NORMAL',
        }),
      ]
      const result = await service.obtenerIdNodoSiguiente(conexiones)

      expect(result).toEqual('N005')
    })
  })

  describe('ejecutarNodoTest', () => {
    it('debería retornar true si se genera el certificado en modo test', async () => {
      const nodoCertificado = new Nodo({
        nombre: 'Generar certificado',
        tipo: NodoTipo.CERTIFICADO,
        configuracion: {
          selloAgua: false,
          firma: {
            tipoFirma: TipoFirma.CERTIFICADO,
            certificado: 'c0001',
          },
          qr: {
            enlace: true,
            informacionAdicional: [],
          },
          mapeoConfig: [
            {
              origen: 'XYZ.persona.nombre',
              estatico: false,
              destino: 'A0CMQCG68H.nombre',
            },
          ],
        },
        idRecurso: 'c0001',
      })
      const formulario = {
        ...new Formulario({ nombre: 'Certificación' }),
        versionMayor: 1,
        vesionMenor: 0,
        repetirEncabezado: false,
        vigencia: {
          anos: 0,
          meses: 0,
          dias: 15,
        },
        contenedor: {},
      }
      const tramiteCertificacion = new TramiteCertificacion({
        id: 'tc0001',
        usuario: new Usuario({
          id: 'us0001',
          persona: new Persona({
            nombres: 'JUAN',
            primerApellido: 'PEREZ',
            segundoApellido: 'LOPEZ',
            tipoDocumento: 'DNI',
            nroDocumento: '12345678',
          }),
        }),
        tramite: new Tramite({
          id: 't0001',
          nombre: 'Certificación',
          entidad: new Entidad({
            id: 'e0001',
            cierresDescendientes: [new Cierre({ idRaiz: 'r0001' })],
          }),
          idEntidad: 'e0001',
        }),
        idUsuarioSolicitante: 'us0001',
      })
      const idTramitePaso = 'tp0001'
      const datosEntrada = {
        certificadoDetalle: {
          Y1Z99CPNNU: {
            componente: 'personaNatural',
            multiple: false,
            tipo: 'objeto',
            valores: [
              {
                ssndtNroDocumento: '12345678',
                ssndtNombres: 'Juan',
                ssndtPrimerApellido: 'Perez',
                ssndtSegundoApellido: 'Lopez',
              },
            ],
          },
        },
        infoAdicionalQr: {},
      }
      const certificadoPdf = {
        base64: 'certificadoBase64',
        type: 'application/pdf',
        originalname: 'certificado.pdf',
        typefile: 'pdf',
      }
      const minioResponse = {
        estado: true,
        hash: 'hashCertificado',
        mensaje: 'Finalizado con exito.',
      }
      const metadata = {
        idEntidad: tramiteCertificacion.tramite.idEntidad,
        qrImage: qrBase64,
        vistaPrevia: false,
        esTest: true,
      }
      formularioService.obtenerPorId.mockResolvedValue(formulario)
      tramitePasoService.actualizar.mockResolvedValue({
        id: idTramitePaso,
      })
      mapperService.obtenerDatosEntrada.mockResolvedValue(datosEntrada)
      formularioService.obtenerCertificadoPdf.mockResolvedValue(certificadoPdf)
      minioFileService.guardarArchivoEncriptado.mockResolvedValue(minioResponse)
      tramiteArchivoService.crear.mockResolvedValue({} as TramiteArchivo)
      tramitePasoService.actualizar.mockResolvedValue({ id: idTramitePaso })

      const result = await service.ejecutarNodoTest(
        idTramitePaso,
        nodoCertificado,
        tramiteCertificacion
      )

      const entradaEsperadaCrearArchivo = expect.objectContaining({
        id: expect.any(String),
        hash: minioResponse.hash,
        idEntidad:
          tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz,
        idTramiteCertificacion: tramiteCertificacion.id,
        idTramitePaso: idTramitePaso,
        tipo: TipoTramiteArchivoEnum.CERTIFICADO,
        nombre: `${formulario.nombre}.pdf`,
        metadata: {
          codigoTransaccion: expect.any(String),
        },
        firmado: false,
      })
      expect(formularioService.obtenerPorId).toHaveBeenCalled()
      expect(tramitePasoService.actualizar).toHaveBeenCalled()
      expect(mapperService.obtenerDatosEntrada).toHaveBeenCalled()
      expect(formularioService.obtenerCertificadoPdf).toHaveBeenCalledWith(
        nodoCertificado.idRecurso,
        datosEntrada.certificadoDetalle,
        metadata,
        expect.any(String),
        undefined
      )
      expect(minioFileService.guardarArchivoEncriptado).toHaveBeenCalled()
      expect(tramiteArchivoService.crear).toHaveBeenCalledWith(
        entradaEsperadaCrearArchivo,
        USUARIO_SISTEMA,
        undefined
      )
      expect(result).toBeTruthy()
    })
  })
})
