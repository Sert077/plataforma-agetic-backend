import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { EntidadService } from './entidad.service'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'
import { MaquinaFormulario } from '@/common/transitions/machines/maquina-formulario'
import { TransicionEstadoService } from '@/common/transitions/validar-transicion-estado.service'
import { BaseService } from '../../../common/base'
import { Messages } from '../../../common/constants/response-messages'
import { TextService } from '../../../common/lib/text.service'
import { FormularioRepository } from '../repository'
import {
  EstadoFormulario,
  TipoFormulario,
} from '@/application/entidad/constants'
import { CertificadoEstructuraService } from './certificado-estructura.service'
import { GeneradorPdfService } from '@/common/lib/generador-pdf.service'
import {
  DEFAULT_MAYOR_VERSION,
  DEFAULT_MINOR_VERSION,
  PlantillaPdf,
} from '@/common/constants'
import { ReporteadorServicePDF } from '@/core/external-services/reporteador/reporteador.service'
import { FormularioVisitor } from './validacion/visitor/formulario.visitor'
import { ComponenteFormulario } from './validacion/util/componente-formulario'
import {
  ErroresFormulario,
  FormDto,
} from './validacion/util/errores-formulario'
import { Transiciones } from '@/common/transitions/constants/constants'
import { obtenerNuevaVersion } from '@/application/flujo/util/versionamiento'
import { TipoVersion } from '@/application/flujo/constant'
import {
  EncabezadoFormPdf,
  MetadataGeneradorPdf,
} from '../interface/certificado-estructura.inteface'
import { TemplateService } from '../template/encabezado-formulario'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import {
  buscarEnJson,
  filterInForm,
  obtenerCodigosObjetos,
} from '@/application/tramite/util/operaciones-formulario'
import { ArchivoService } from './archivo.service'
import {
  FiltroFormularioDto,
  CampoDto,
  FormularioEstructuraDto,
  PublicarFormularioDto,
  FormularioDto,
  CrearFormularioDto,
} from '../dtos'
import { EvaluadorExpresionService } from './evaluador-expresion.service'

@Injectable()
export class FormularioService extends BaseService {
  constructor(
    @Inject(FormularioRepository)
    private formularioRepository: FormularioRepository,
    private entidadService: EntidadService,
    private readonly certificadoEstructuraService: CertificadoEstructuraService,
    private readonly reporteadorService: ReporteadorServicePDF,
    private readonly formularioVisitor: FormularioVisitor,
    private readonly minioFileService: FileMinIOService,
    private readonly archivoService: ArchivoService,
    private readonly evaluadorExpresionService: EvaluadorExpresionService
  ) {
    super()
  }

  async listar(
    filtroFormularioDto: FiltroFormularioDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    return await this.formularioRepository.listar(
      filtroFormularioDto,
      sesion.idEntidad,
      transaccion
    )
  }

  async listaSimple(idEntidad: string, transaccion?: EntityManager) {
    const formulario = await this.formularioRepository.listaSimple(
      idEntidad,
      transaccion
    )
    if (!formulario) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }
    return formulario
  }

  async buscarPorID(idFormulario: string, transaccion?: EntityManager) {
    const formulario = await this.formularioRepository.buscarPorId(
      idFormulario,
      transaccion
    )
    if (!formulario) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }
    return formulario
  }

  async buscarPorIdYEntidad(
    idFormulario: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const formulario = await this.formularioRepository.buscarPorIdYEntidad(
      idFormulario,
      idEntidad,
      transaccion
    )
    if (!formulario) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)

    return formulario
  }

  @TransaccionOpcional(FormularioRepository)
  async obtenerPorId(
    idEntidad: string,
    idFormulario: string,
    transaccion?: EntityManager
  ) {
    const formulario = await this.buscarPorIdYEntidad(
      idFormulario,
      idEntidad,
      transaccion
    )
    const entidad = await this.entidadService.obtenerArbolEntidad(
      idEntidad,
      transaccion
    )
    const contenido = await this.minioFileService.obtenerDocumentoDecodificado(
      `${process.env.BUCKET_TEMPLATES}` || 'formularios',
      formulario.hash,
      entidad.idRaiz,
      `${entidad.idDescendiente}/`
    )
    const contenidoParse = JSON.parse(contenido)
    return {
      contenedor: {
        ...contenidoParse,
        versionMayor: formulario.versionMayor,
        versionMenor: formulario.versionMenor,
      },
      id: formulario.id,
      versionMayor: formulario.versionMayor,
      vesionMenor: formulario.versionMenor,
      nombre: formulario.nombre,
      descripcion: formulario.descripcion,
      codigo: formulario.codigo,
      codigoFormulario: formulario.codigoFormulario,
      tipo: formulario.tipo,
      cite: formulario.cite,
      vigencia: formulario.vigencia,
      repetirEncabezado: contenidoParse.repetirEncabezado,
    }
  }

  @TransaccionOpcional(FormularioRepository)
  async obtenerFormularioPorId(
    idFormulario: string,
    transaccion?: EntityManager
  ) {
    const formulario = await this.buscarPorID(idFormulario, transaccion)
    const entidad = await this.entidadService.obtenerArbolEntidad(
      formulario.idEntidad,
      transaccion
    )
    const contenido = await this.minioFileService.obtenerDocumentoDecodificado(
      `${process.env.BUCKET_TEMPLATES}` || 'formularios',
      formulario.hash,
      entidad.idRaiz,
      `${entidad.idDescendiente}/`
    )

    const contenidoParse = JSON.parse(contenido)
    return {
      contenedor: {
        ...contenidoParse,
        versionMayor: formulario.versionMayor,
        versionMenor: formulario.versionMenor,
      },
      id: formulario.id,
      versionMayor: formulario.versionMayor,
      versionMenor: formulario.versionMenor,
      nombre: formulario.nombre,
      descripcion: formulario.descripcion,
      codigo: formulario.codigo,
      codigoFormulario: formulario.codigoFormulario,
      tipo: formulario.tipo,
      cite: formulario.cite,
      vigencia: formulario.vigencia,
      idEntidad: formulario.idEntidad,
      servicios: formulario.servicios,
      estado: formulario.estado,
      repetirEncabezado: contenidoParse.repetirEncabezado,
      metadata: formulario.metadata,
    }
  }

  async obtenerAtributosPorId(
    idFormulario: string,
    transaccion?: EntityManager
  ) {
    const formulario = await this.formularioRepository.buscarPorId(
      idFormulario,
      transaccion
    )
    if (!formulario) throw new NotFoundException(Messages.NOT_FOUND_FORM)
    return formulario
  }

  @TransaccionOpcional(FormularioRepository)
  async publicar(
    idFormulario: string,
    formularioDto: PublicarFormularioDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const formulario = await this.obtenerFormularioPorId(
      idFormulario,
      transaccion
    )

    const maquinaFormulario = new MaquinaFormulario(formulario.estado)

    const nuevoEstado = TransicionEstadoService.validarTransicion(
      maquinaFormulario,
      Transiciones.PUBLICAR
    )

    const tieneVersion =
      formulario.versionMayor !== null && formulario.versionMenor !== null

    if (tieneVersion) {
      return await this.formularioRepository.actualizar(
        idFormulario,
        { estado: nuevoEstado },
        sesion.usuarioAuditoria,
        transaccion
      )
    }

    const errores = await this.validarFormulario(idFormulario, transaccion)

    if (errores.length > 0) {
      return errores
    }

    if (formulario.tipo === TipoFormulario.CERTIFICADO) {
      const valido = await this.validarQR(formulario)
      if (!valido) throw new PreconditionFailedException(Messages.QR_REQUIRED)
    }

    const { ultimaVersion } = await this.obtenerUltimaVersion(
      formulario.codigoFormulario,
      sesion.idEntidad,
      transaccion
    )

    const [MAYOR, MENOR] = ultimaVersion
      ? obtenerNuevaVersion(
          ultimaVersion.versionMayor,
          ultimaVersion.versionMenor,
          formularioDto.tipoVersion
        )
      : [DEFAULT_MAYOR_VERSION, DEFAULT_MINOR_VERSION]

    return await this.formularioRepository.actualizar(
      idFormulario,
      {
        estado: nuevoEstado,
        versionMayor: MAYOR,
        versionMenor: MENOR,
      },
      sesion.usuarioAuditoria,
      transaccion
    )
  }

  async obtenerUltimaVersion(
    codigoFormulario: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const formulario = await this.formularioRepository.obtenerUltimaVersion(
      codigoFormulario,
      idEntidad,
      transaccion
    )

    if (!formulario) {
      return {
        ultimaVersion: null,
        siguienteVersion: {
          mayor: '1.0',
          menor: '1.0',
        },
      }
    }

    const [m, n] = obtenerNuevaVersion(
      formulario.versionMayor,
      formulario.versionMenor,
      TipoVersion.MAYOR
    )
    const [x, y] = obtenerNuevaVersion(
      formulario.versionMayor,
      formulario.versionMenor,
      TipoVersion.MENOR
    )

    return {
      ultimaVersion: formulario,
      siguienteVersion: {
        mayor: `${m}.${n}`,
        menor: `${x}.${y}`,
      },
    }
  }

  validarQR(contenedor: any) {
    if (Array.isArray(contenedor)) {
      return contenedor.some((item) => this.validarQR(item))
    } else if (typeof contenedor === 'object' && contenedor !== null) {
      if (contenedor.tipo === 'qr') {
        return true
      }
      return Object.values(contenedor).some((value) => this.validarQR(value))
    }
    return false
  }

  @TransaccionOpcional(FormularioRepository)
  async despublicar(
    idFormulario: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const formulario = await this.buscarPorIdYEntidad(
      idFormulario,
      sesion.idEntidad,
      transaccion
    )

    const maquinaFormulario = new MaquinaFormulario(formulario.estado)

    const nuevoEstado = TransicionEstadoService.validarTransicion(
      maquinaFormulario,
      transicion
    )

    return await this.formularioRepository.actualizar(
      idFormulario,
      { estado: nuevoEstado },
      sesion.usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(FormularioRepository)
  async actualizar(
    idFormulario: string,
    formularioDto: Partial<FormularioDto>,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const formulario = await this.buscarPorIdYEntidad(
      idFormulario,
      sesion.idEntidad,
      transaccion
    )

    // El formulario solo es editable en estado inactivo
    if (formulario.estado !== EstadoFormulario.INACTIVO) {
      throw new ConflictException(Messages.NOT_EDITABLE_DOC)
    }

    if (formularioDto.cite) {
      await this.validarCiteUnico(
        formularioDto.cite,
        sesion.idEntidad,
        transaccion
      )
    }

    return await this.formularioRepository.actualizar(
      idFormulario,
      formularioDto,
      sesion.usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(FormularioRepository)
  async actualizarFormularioJson(
    idFormulario: string,
    datosFormulario: FormularioEstructuraDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    // Validamos la expresión
    this.evaluadorExpresionService.validarExpresionesJson(datosFormulario)
    const formulario = await this.buscarPorIdYEntidad(
      idFormulario,
      sesion.idEntidad,
      transaccion
    )

    if (formulario.estado !== EstadoFormulario.INACTIVO) {
      throw new ConflictException(Messages.NOT_EDITABLE_DOC)
    }

    const formularioConCite = await this.formularioRepository.buscarPorCite(
      datosFormulario.cite,
      sesion.idEntidad,
      transaccion
    )

    if (formularioConCite && formularioConCite.id !== formulario.id) {
      throw new PreconditionFailedException(Messages.CITE_VALIDATION)
    }

    datosFormulario.versionMayor = formulario.versionMayor
    datosFormulario.versionMenor = formulario.versionMenor

    const entidad = await this.entidadService.obtenerArbolEntidad(
      sesion.idEntidad,
      transaccion
    )

    const hash = await this.minioFileService.guardarDocumentoCodificado(
      `${process.env.BUCKET_TEMPLATES}` || 'formularios',
      JSON.stringify(datosFormulario),
      entidad.idRaiz,
      `${entidad.idDescendiente}/`,
      formulario.hash
    )

    const idPeticiones = buscarEnJson(datosFormulario, 'peticion')
    const accionesForm = buscarEnJson(datosFormulario, 'acciones')
    const acciones = accionesForm
      .filter((acciones) => acciones && acciones.length > 0)
      .flat()

    return await this.formularioRepository.actualizar(
      idFormulario,
      {
        hash,
        nombre: datosFormulario.nombre,
        cite: datosFormulario.cite,
        vigencia: datosFormulario.vigencia,
        descripcion: datosFormulario.descripcion,
        codigoFormulario: datosFormulario.codigoFormulario,
        servicios: [...new Set(idPeticiones)],
        metadata: {
          nombresObjetos: obtenerCodigosObjetos(datosFormulario),
          acciones,
        },
      },
      sesion.usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(FormularioRepository)
  async crearFormulario(
    datosFormulario: CrearFormularioDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const codigo =
      datosFormulario.codigo ?? TextService.generateShortRandomText(12)

    // Verificamos que el CITE no se duplique
    await this.validarCiteUnico(
      datosFormulario.cite,
      sesion.idEntidad,
      transaccion
    )

    const formularioDto: FormularioDto = {
      hash: '',
      nombre: datosFormulario.nombre,
      descripcion: datosFormulario.descripcion || undefined,
      codigo,
      codigoFormulario: datosFormulario.codigoFormulario,
      tipo: datosFormulario.tipo,
      idEntidad: sesion.idEntidad,
      cite: datosFormulario.cite,
      vigencia:
        datosFormulario.tipo === TipoFormulario.CERTIFICADO
          ? datosFormulario.vigencia
          : undefined,
      servicios: datosFormulario?.servicios || [],
      metadata: datosFormulario?.metadata || {},
    }

    const formulario = await this.formularioRepository.crear(
      formularioDto,
      sesion.usuarioAuditoria,
      transaccion
    )

    const entidad = await this.entidadService.obtenerArbolEntidad(
      sesion.idEntidad,
      transaccion
    )

    const cuerpoSanitizado = SanitizacionJsonService.sanitizarJsonObject(
      datosFormulario.cuerpo
    )
    const cuerpoFormulario = {
      ...cuerpoSanitizado,
      codigo,
      nombre: datosFormulario.nombre,
      descripcion: datosFormulario.descripcion,
      codigoFormulario: datosFormulario.codigoFormulario,
    }

    const hash = await this.minioFileService.guardarDocumentoCodificado(
      `${process.env.BUCKET_TEMPLATES}` || 'formularios',
      JSON.stringify(cuerpoFormulario),
      entidad.idRaiz,
      `${entidad.idDescendiente}/`
    )

    await this.formularioRepository.actualizar(
      formulario.id,
      { hash: hash },
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: formulario.id, codigo: codigo }
  }

  @TransaccionOpcional(FormularioRepository)
  async listarVersionesFormulario(
    idFormulario: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const formulario = await this.buscarPorIdYEntidad(
      idFormulario,
      idEntidad,
      transaccion
    )

    const formularios =
      await this.formularioRepository.listarVersionesFormulario(
        formulario.codigoFormulario,
        idEntidad,
        transaccion
      )

    return formularios
  }

  @TransaccionOpcional(FormularioRepository)
  async clonarFormulario(
    idFormulario: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const formulario = await this.buscarPorIdYEntidad(
      idFormulario,
      sesion.idEntidad,
      transaccion
    )

    const maquinaFormulario = new MaquinaFormulario(formulario.estado)
    TransicionEstadoService.validarTransicion(maquinaFormulario, transicion)

    const entidad = await this.entidadService.obtenerArbolEntidad(
      sesion.idEntidad,
      transaccion
    )

    const content = await this.minioFileService.obtenerDocumentoDecodificado(
      `${process.env.BUCKET_TEMPLATES}` || 'formularios',
      formulario.hash,
      entidad.idRaiz,
      `${entidad.idDescendiente}/`
    )

    const randomCode = TextService.generateShortRandomText(3)
    const nombreFormulario = `${formulario.nombre} (COPIA ${randomCode})`
    let nuevoCite = `${formulario.cite}-${randomCode}`

    if (nuevoCite.length > 50) {
      nuevoCite = nuevoCite.substring(0, 46) + randomCode
    }

    const contenido = JSON.parse(content)
    contenido.nombre = nombreFormulario
    contenido.cite = nuevoCite
    contenido.versionMayor = null
    contenido.versionMenor = null

    // Clonacion de imagenes del formulario
    const imagenes = filterInForm(
      contenido.cuerpo.componentes,
      (elemento) => elemento.tipo === 'imagen'
    ) as CampoDto[]

    for (const imagen of imagenes) {
      if (imagen.valorDefecto) {
        const res = await this.archivoService.clonar(
          imagen.valorDefecto,
          sesion.idEntidad,
          sesion.usuarioAuditoria,
          transaccion
        )
        imagen.valorDefecto = res.id
      }
    }

    const clonFormulario = new CrearFormularioDto()
    clonFormulario.nombre = nombreFormulario
    clonFormulario.descripcion = formulario.descripcion
    clonFormulario.tipo = formulario.tipo
    clonFormulario.codigoFormulario = formulario.codigoFormulario
    clonFormulario.cite = nuevoCite
    clonFormulario.vigencia = formulario.vigencia
    clonFormulario.cuerpo = contenido
    clonFormulario.servicios = formulario.servicios
    clonFormulario.metadata = formulario.metadata

    const resultado = await this.crearFormulario(
      clonFormulario,
      sesion,
      transaccion
    )

    return resultado
  }

  @TransaccionOpcional(FormularioRepository)
  async guardarDetalleFormulario(
    idTramiteArchivo: string,
    formDetalle: any,
    referencias: {
      idTramiteCertificacion: string
      idEntidad: string
      hashArchivoAntiguo?: string
    },
    transaccion?: EntityManager
  ) {
    const { idTramiteCertificacion, idEntidad, hashArchivoAntiguo } =
      referencias

    const entidad = await this.entidadService.obtenerArbolEntidad(
      idEntidad,
      transaccion
    )

    const { hash } = await this.minioFileService.guardarArchivoEncriptado(
      `${process.env.BUCKET_WORKFLOW}` || 'tramites',
      JSON.stringify(formDetalle),
      entidad.idRaiz,
      idTramiteArchivo,
      `${idTramiteCertificacion}/`,
      hashArchivoAntiguo
    )

    return { hash, idEntidadRaiz: entidad.idRaiz }
  }

  @TransaccionOpcional(FormularioRepository)
  async eliminar(
    idFormulario: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const formulario = await this.buscarPorIdYEntidad(
      idFormulario,
      sesion.idEntidad,
      transaccion
    )

    const maquinaFormulario = new MaquinaFormulario(formulario.estado)

    const nuevoEstado = TransicionEstadoService.validarTransicion(
      maquinaFormulario,
      transicion
    )

    return await this.formularioRepository.actualizar(
      idFormulario,
      { estado: nuevoEstado },
      sesion.usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(FormularioRepository)
  async obtenerVistaPreviaPdf(
    sesion: SesionEntidadDto,
    body: FormularioEstructuraDto,
    transaccion?: EntityManager
  ) {
    const { cuerpo, encabezado, piePagina, ...rest } = body

    const encabezadoFormulario = TemplateService.generarEncabezadoFormulario({
      cite: '{{cite}}',
    })

    const pieCertificado = TemplateService.generarPieCertificado()

    const certificado = {
      ...rest,
      contenedor: {
        encabezado: encabezado
          ? {
              ...encabezado,
              estructura: [
                ...encabezadoFormulario.estructura,
                ...(encabezado?.estructura || []),
              ],
            }
          : { ...encabezadoFormulario },
        cuerpo,
        piePagina: piePagina
          ? {
              ...piePagina,
              estructura: [
                ...(piePagina?.estructura || []),
                ...pieCertificado.estructura,
              ],
            }
          : { ...pieCertificado },
      },
    }

    const metadata: MetadataGeneradorPdf = {
      idEntidad: sesion.idEntidad,
      vistaPrevia: true,
    }

    return await this.generarDocumentoPdf(
      certificado,
      {},
      metadata,
      transaccion
    )
  }

  @TransaccionOpcional(FormularioRepository)
  async obtenerVistaPreviaPdfPorId(
    idFormulario: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const certificado = await this.obtenerFormularioPorId(
      idFormulario,
      transaccion
    )

    const metadata: MetadataGeneradorPdf = {
      idEntidad: sesion.idEntidad,
      vistaPrevia: true,
    }

    return await this.generarDocumentoPdf(
      certificado,
      {},
      metadata,
      transaccion
    )
  }

  async obtenerCertificadoPdf(
    idCertificado: string,
    detalle: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    cite: string,
    transaccion?: EntityManager
  ) {
    this.logger.info(['----------------Obtener certificado-----------------'])
    const { idEntidad } = metadata
    const certificado = await this.obtenerPorId(
      idEntidad,
      idCertificado,
      transaccion
    )

    const encabezadoFormulario = TemplateService.generarEncabezadoFormulario({
      cite: cite,
    })
    const pieCertificado = TemplateService.generarPieCertificado()

    const certificadoActualizado = {
      ...certificado,
      contenedor: {
        encabezado: certificado.contenedor.encabezado
          ? {
              ...certificado.contenedor.encabezado,
              estructura: [
                ...encabezadoFormulario.estructura,
                ...(certificado.contenedor.encabezado?.estructura || []),
              ],
            }
          : { ...encabezadoFormulario },
        cuerpo: certificado.contenedor.cuerpo,
        piePagina: certificado.contenedor.piePagina
          ? {
              ...certificado.contenedor.piePagina,
              estructura: [
                ...(certificado.contenedor.piePagina?.estructura || []),
                ...pieCertificado.estructura,
              ],
            }
          : { ...pieCertificado },
      },
    }

    return this.generarDocumentoPdf(
      certificadoActualizado,
      detalle,
      metadata,
      transaccion
    )
  }

  async obtenerFormularioPdf(
    idFormulario: string,
    detalle: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    encabezadoForm: EncabezadoFormPdf,
    transaccion?: EntityManager
  ) {
    this.logger.info(['-------------Obteniendo formulario PDF--------------'])
    const { idEntidad } = metadata
    const { cite, nombreTramite } = encabezadoForm

    const formulario = await this.obtenerPorId(
      idEntidad,
      idFormulario,
      transaccion
    )

    if (formulario.tipo !== TipoFormulario.FORMULARIO) {
      throw new PreconditionFailedException(Messages.DOCUMENT_TYPE_FORM)
    }

    const {
      nombre: tituloFormulario,
      codigoFormulario,
      versionMayor,
      vesionMenor,
    } = formulario

    const subtituloFormulario = `${codigoFormulario} v${versionMayor}.${vesionMenor}`

    const encabezadoFormulario = TemplateService.generarEncabezadoFormulario({
      cite,
    })

    const seccionTituloFormulario =
      TemplateService.generarSeccionTituloFormulario({
        nombreTramite: nombreTramite,
        tituloFormulario,
        subtituloFormulario,
      })

    const formularioActualizado = {
      ...formulario,
      contenedor: {
        encabezado: encabezadoFormulario,
        cuerpo: {
          ...formulario.contenedor.cuerpo,
          componentes: [
            seccionTituloFormulario,
            ...formulario.contenedor.cuerpo.componentes,
          ],
        },
        piePagina: formulario.contenedor.piePagina,
      },
    }

    formulario.contenedor = formularioActualizado.contenedor

    return this.generarDocumentoPdf(
      { ...formulario, repetirEncabezado: true },
      detalle,
      metadata,
      transaccion
    )
  }

  private async generarDocumentoPdf(
    certificado: any,
    detalle: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    transaccion?: EntityManager
  ) {
    const { marcaAgua, esTest } = metadata
    const { repetirEncabezado } = certificado

    const certificadoHtml = await this.generarEstructura(
      certificado.contenedor,
      detalle,
      metadata,
      repetirEncabezado,
      transaccion
    )

    const altoEncPie =
      this.certificadoEstructuraService.obtenerAltoEncabezadoPiePagina(
        certificado.contenedor
      )

    const certificadoPdf = await this.reporteadorService.generarPdfEjs(
      {
        plantilla: PlantillaPdf.CERTIFICADO,
        datos: certificadoHtml.cuerpo,
        opciones: {
          pageSize: 'Letter',
          B: `${altoEncPie?.piePagina}cm`,
          L: '2cm',
          R: '2cm',
          T: repetirEncabezado ? `${altoEncPie?.encabezado}cm` : `2cm`,
        },
        header: certificadoHtml.encabezado,
        footer: certificadoHtml.piePagina,
        wkImageWaterMark: marcaAgua,
      },
      esTest
    )

    return {
      originalname: certificado.nombre,
      typefile: `pdf`,
      type: `application/pdf`,
      base64: certificadoPdf.base64,
    }
  }

  async generarEstructura(
    certificado: FormularioEstructuraDto,
    detalle: Record<string, any>,
    metadata: MetadataGeneradorPdf,
    repetirEncabezado?: boolean,
    transaccion?: EntityManager
  ) {
    const { encabezado, cuerpo, piePagina } = certificado

    const certificadoHtml: any = {}
    let cuerpoContenido
    let cuerpoEncabezado
    if (cuerpo) {
      const estructura =
        await this.certificadoEstructuraService.generarCuerpoCertificado(
          cuerpo,
          detalle,
          metadata,
          transaccion
        )
      cuerpoContenido =
        GeneradorPdfService.generarCuerpoDocumentoPdf(estructura)
    }

    if (encabezado) {
      const estructura =
        await this.certificadoEstructuraService.generarPieCabeceraCertificado(
          encabezado,
          detalle,
          metadata,
          transaccion
        )
      cuerpoEncabezado =
        GeneradorPdfService.generarEncabezadoPieDocumentoPdf(estructura)
    }

    if (piePagina) {
      const estructura =
        await this.certificadoEstructuraService.generarPieCabeceraCertificado(
          piePagina,
          detalle,
          metadata,
          transaccion
        )
      certificadoHtml.piePagina =
        GeneradorPdfService.generarEncabezadoPieDocumentoPdf(estructura)
    }

    if (!repetirEncabezado) {
      certificadoHtml.cuerpo = {
        cuerpo: `${cuerpoEncabezado?.cuerpo || ''}${cuerpoContenido?.cuerpo || ''}`,
        estilos: cuerpoContenido?.estilos || '',
      }
    } else {
      certificadoHtml.cuerpo = cuerpoContenido
      certificadoHtml.encabezado = cuerpoEncabezado
    }

    return certificadoHtml
  }

  @TransaccionOpcional(FormularioRepository)
  async guardarDetalleFormularioSinValidacion(
    idFormulario: string,
    formDetalle: any,
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const formulario = await this.obtenerFormularioPorId(
      idFormulario,
      transaccion
    )
    const entidad = await this.entidadService.obtenerArbolEntidad(
      formulario.idEntidad,
      transaccion
    )

    const { hash } = await this.minioFileService.guardarArchivoEncriptado(
      `${process.env.BUCKET_WORKFLOW}` || 'tramites',
      JSON.stringify(formDetalle),
      entidad.idRaiz,
      formulario.id,
      `${idTramiteCertificacion}/`
    )

    return { hash, idEntidad: formulario.idEntidad }
  }

  async obtenerPorCodigo(
    codigo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.formularioRepository.buscarPorCodigo(
      codigo,
      idEntidad,
      transaccion
    )
  }

  async validarFormulario(idFormulario: string, transaccion?: EntityManager) {
    const formulario = await this.obtenerFormularioPorId(
      idFormulario,
      transaccion
    )

    const contexto = {
      tipoFormulario: formulario.tipo,
      qr: [],
    }
    const erroresFormulario = new ErroresFormulario()

    const cuerpo = new ComponenteFormulario(formulario.contenedor?.cuerpo)

    if (formulario.tipo === TipoFormulario.CERTIFICADO) {
      if (formulario.contenedor?.encabezado) {
        const encabezado = new ComponenteFormulario(
          formulario.contenedor?.encabezado
        )
        await encabezado.accept(
          this.formularioVisitor,
          erroresFormulario,
          contexto,
          transaccion
        )
      }

      if (formulario.contenedor?.piePagina) {
        const piePagina = new ComponenteFormulario(
          formulario.contenedor?.piePagina
        )

        await piePagina.accept(
          this.formularioVisitor,
          erroresFormulario,
          contexto,
          transaccion
        )
      }
    }

    await cuerpo.accept(
      this.formularioVisitor,
      erroresFormulario,
      contexto,
      transaccion
    )

    if (formulario.contenedor?.cuerpo?.componentes.length <= 0) {
      erroresFormulario.agregarErrorComponente(
        {
          titulo: formulario.nombre,
          codigo: formulario.codigo,
          tipo: 'formulario',
        } satisfies FormDto,
        `El formulario se encuentra vacio.`
      )
    }

    const { tipoFormulario } = contexto
    const qr = contexto.qr as Array<CampoDto>
    if (tipoFormulario === TipoFormulario.CERTIFICADO) {
      if (qr.length < 1) {
        erroresFormulario.agregarErrorComponente(
          {
            titulo: formulario.nombre,
            codigo: formulario.codigo,
            tipo: 'formulario',
          } satisfies FormDto,
          `Es necesario que el certificado tenga un campo QR.`
        )
      }
      if (qr.length > 1) {
        erroresFormulario.agregarErrorComponente(
          {
            titulo: formulario.nombre,
            codigo: formulario.codigo,
            tipo: 'formulario',
          } satisfies FormDto,
          `El certificado excede la cantidad permitida de codigos QR.`
        )
      }
    }

    return erroresFormulario.obtenerErroresComponentes()
  }

  async validarCiteUnico(
    cite: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const citeFormulario = await this.formularioRepository.buscarPorCite(
      cite,
      idEntidad,
      transaccion
    )

    if (citeFormulario)
      throw new PreconditionFailedException(Messages.CODE_VALIDATION)
  }

  async obtenerFormularioPorCite(
    cite: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.formularioRepository.buscarPorCite(
      cite,
      idEntidad,
      transaccion
    )
  }
}
