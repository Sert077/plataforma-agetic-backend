import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { BaseService } from '../../../common/base'
import { Messages } from '../../../common/constants/response-messages'
import { ActualizarTramitePasoDto, CrearTramitePasoDto } from '../dto'
import { TramitePasoRepository } from '../repository/tramite-paso.repository'
import { TramiteCertificacionRepository } from '../repository/tramite-certificacion.repository'
import { TramiteRepository } from '../repository/tramite.repository'
import { EntidadRepository } from '@/application/entidad/repository'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { ActualizarEstadoCustomDto } from '@/application/flujo/dto/tramite-paso.dto'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { TramiteArchivoService } from './tramite-archivo.service'
import { TipoTramiteArchivoEnum, TramiteCertificacionTipo } from '../constants'
import { SesionDto, SesionEntidadDto } from '@/common/dto/sesion.dto'
import { RolEnum } from '@/core/authorization/rol.enum'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import {
  analyzePdfForJavaScript,
  sha256,
} from '@/common/utils/file-upload.utils'
import { Formulario } from '@/application/entidad/entity/formulario.entity'
import dayjs from 'dayjs'
import { NodoTipo } from '@/application/flujo/constant'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { NodoService } from '@/application/flujo/service/nodo.service'
import { BitacoraTramiteRepository } from '../repository/bitacora-tramite.repository'
import { TextService } from '@/common/lib/text.service'
import { StatusBandejaTramitePaso } from '@/common/constants'
import {
  EncabezadoFormPdf,
  MetadataGeneradorPdf,
} from '@/application/entidad/interface/certificado-estructura.inteface'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { ConfigService } from '@nestjs/config'
import path from 'path'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import {
  FileType,
  MagicNumberValidator,
} from '@/common/validation/magic-number.validator'
import { ArchivoBase64, CampoDto } from '@/application/entidad/dtos'
import { FlujoRepository, NodoRepository } from '@/application/flujo/repository'
import { AsignacionAgenciaService } from './asignacion-agencia.service'

@Injectable()
export class TramitePasoService extends BaseService {
  constructor(
    @Inject(TramitePasoRepository)
    private readonly tramitePasoRepository: TramitePasoRepository,
    @Inject(UsuarioRolRepository)
    private readonly usuarioRolRepository: UsuarioRolRepository,
    @Inject(TramiteCertificacionRepository)
    private readonly tramiteCertificacionRepository: TramiteCertificacionRepository,
    @Inject(FlujoRepository)
    private readonly flujoRepository: FlujoRepository,
    @Inject(TramiteRepository)
    private readonly tramiteRepository: TramiteRepository,
    @Inject(EntidadRepository)
    private readonly entidadRepository: EntidadRepository,
    @Inject(NodoRepository)
    private readonly nodoRepository: NodoRepository,
    @Inject(BitacoraTramiteRepository)
    private readonly bitacoraTramiteRepository: BitacoraTramiteRepository,
    private readonly entidadArbolService: EntidadArbolService,
    private readonly tramiteArchivoService: TramiteArchivoService,
    private readonly formularioService: FormularioService,
    private readonly nodoService: NodoService,
    private readonly minioFileService: FileMinIOService,
    private readonly configService: ConfigService,
    private readonly peticionService: PeticionService,
    private readonly asignacionAgenciaService: AsignacionAgenciaService
  ) {
    super()
  }

  @TransaccionOpcional(TramitePasoRepository)
  async crear(
    tramitePasoDto: CrearTramitePasoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nuevoTramitePaso = await this.tramitePasoRepository.crear(
      tramitePasoDto,
      usuarioAuditoria,
      transaccion
    )

    return nuevoTramitePaso
  }

  async listar(idTramiteCertificacion: string, transaccion?: EntityManager) {
    const resultado = await this.tramitePasoRepository.listar(
      idTramiteCertificacion,
      transaccion
    )

    return resultado
  }

  async listarPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await this.tramitePasoRepository.listarPorIdTramiteCertificacion(
      idTramiteCertificacion,
      transaccion
    )
  }

  async buscarPorId(id: string) {
    const tramitePaso = await this.tramitePasoRepository.buscarPorId(id)
    return tramitePaso
  }

  async obtenerPorId(idTramitePaso: string, transaccion?: EntityManager) {
    const tramitePaso = await this.tramitePasoRepository.buscarPorId(
      idTramitePaso,
      transaccion
    )
    if (!tramitePaso) {
      throw new NotFoundException(Messages.NOT_FOUND_STEP_CERTIFICATION)
    }
    return tramitePaso
  }

  @TransaccionOpcional(TramitePasoRepository)
  async actualizar(
    idTramitePaso: string,
    tramitePasoDto: ActualizarTramitePasoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const tramitePaso = await this.obtenerPorId(idTramitePaso, transaccion)
    // Seteamos información en la columna metadata sin perder información
    tramitePasoDto.metadata = {
      ...tramitePaso.metadata,
      ...tramitePasoDto.metadata,
    }
    await this.tramitePasoRepository.actualizar(
      tramitePaso.id,
      tramitePasoDto,
      usuarioAuditoria,
      transaccion
    )

    if (tramitePasoDto.estadoEditable) {
      await this.bitacoraTramiteRepository.crear(
        {
          estadoPaso: tramitePasoDto.estadoEditable,
          idTramitePaso: tramitePaso.id,
        },
        usuarioAuditoria,
        transaccion
      )
    }

    return { id: tramitePaso.id }
  }

  async obtenerInfoTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const TramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )
    if (!TramiteCertificacion) {
      throw new NotFoundException('No existe el trámite certificación')
    }

    const Flujo = await this.flujoRepository.buscarPorIdFlujo(
      TramiteCertificacion.idFlujo
    )
    if (!Flujo) {
      throw new NotFoundException('No existe el flujo del trámite')
    }

    const tramite = await this.tramiteRepository.buscarPorId(
      Flujo.idTramite,
      transaccion
    )

    if (!tramite) {
      throw new NotFoundException('No existe el trámite plataforma')
    }

    const Entidad = await this.entidadRepository.buscarPorId(
      tramite.idEntidad,
      transaccion
    )

    if (!Entidad) {
      throw new NotFoundException('No existe la entidad del trámite')
    }

    const entidad = await this.entidadArbolService.obtenerArbolEntidad(
      tramite.idEntidad,
      transaccion
    )

    return {
      tramiteCertificacion: TramiteCertificacion,
      tramite: tramite,
      flujo: Flujo,
      entidad: Entidad,
      idEntidadRaiz: entidad.idRaiz,
    }
  }

  async obtenerPasosCertificado(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await this.tramitePasoRepository.listartPasosTypoCertificadoPorIdTramiteCertificacion(
      idTramiteCertificacion,
      transaccion
    )
  }

  async obtenerPasosPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await this.tramitePasoRepository.listartPasosPorIdTramiteCertificacion(
      idTramiteCertificacion,
      transaccion
    )
  }

  @TransaccionOpcional(TramitePasoRepository)
  async actualizarEstadoCustom(
    idTramitePaso: string,
    datos: ActualizarEstadoCustomDto,
    transaccion?: EntityManager
  ) {
    const tramitePaso = await this.tramitePasoRepository.buscarPorId(
      idTramitePaso,
      transaccion
    )
    if (!tramitePaso) {
      throw new PreconditionFailedException('No se encontró el trámite paso')
    }
    const nodo: any = await this.nodoRepository.buscarPorId(
      tramitePaso.idNodo,
      transaccion
    )
    if (nodo.configuracion.estados) {
      if (
        nodo.configuracion.estados.salida === datos.estadoCustom ||
        nodo.configuracion.estados.entrada === datos.estadoCustom ||
        nodo.configuracion.estados.salida === datos.estadoCustom ||
        nodo.configuracion.estados.proceso === datos.estadoCustom
      ) {
        await this.tramitePasoRepository.actualizarEstadoCustom(
          idTramitePaso,
          datos.estadoCustom,
          transaccion
        )
      } else {
        throw new PreconditionFailedException(
          'El estado no pertenece a los estados configurados'
        )
      }
    } else {
      throw new PreconditionFailedException(
        'El nodo no tiene configuración de estados'
      )
    }
  }

  @TransaccionOpcional(TramitePasoRepository)
  async guardarRespaldo(
    idEntidad: string,
    idTramitePaso: string,
    idTramiteCertificacion: string,
    usuarioAuditoria: string,
    files: BufferedFile[],
    transaccion?: EntityManager
  ) {
    const archivo = await this.tramiteArchivoService.crear(
      {
        idEntidad,
        idTramiteCertificacion,
        idTramitePaso,
        tipo: TipoTramiteArchivoEnum.RESPALDO,
      },
      usuarioAuditoria,
      transaccion
    )

    await this.minioFileService.guardarArchivo(
      `${process.env.BUCKET_WORKFLOW}` || 'tramites',
      files[0],
      archivo.id,
      `${idTramiteCertificacion}/`
    )
    return archivo
  }

  async guardarAdjuntosDePasoTramite(
    session: SesionDto,
    idTramitePaso: string,
    files: BufferedFile[],
    transaccion?: EntityManager
  ) {
    const tramitePaso = await this.obtenerPorId(idTramitePaso, transaccion)
    if (!tramitePaso.idTramiteCertificacion) {
      throw new NotFoundException(
        'El paso no esta relacionado con ningún trámite'
      )
    }

    const idTramiteCertificacion = tramitePaso.idTramiteCertificacion
    const informacionTramiteCertificacion =
      await this.obtenerInfoTramiteCertificacion(
        idTramiteCertificacion,
        transaccion
      )

    const usuarioRol = await this.usuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum,
      transaccion
    )
    if (!usuarioRol) {
      throw new NotFoundException(Messages.NOT_FOUND_USER)
    }
    if (tramitePaso.idUsuarioRol !== usuarioRol.id) {
      throw new NotFoundException('No tiene permiso para modificar el Paso')
    }

    //Inactivamos lo otros registros para que se creen nuevos
    await this.tramiteArchivoService.EliminarArchivosDeRespaldoAnterioresDeUnPaso(
      idTramitePaso,
      session.usuarioAuditoria,
      transaccion
    )

    for await (const file of files) {
      const archivo = await this.tramiteArchivoService.crear(
        {
          idEntidad: informacionTramiteCertificacion.idEntidadRaiz,
          idTramiteCertificacion,
          idTramitePaso,
          tipo: TipoTramiteArchivoEnum.RESPALDO,
          clave: file.fieldname,
          nombre: file.originalname,
        },
        session.usuarioAuditoria,
        transaccion
      )
      await this.minioFileService.guardarArchivo(
        `${process.env.BUCKET_WORKFLOW}` || 'tramites',
        file,
        archivo.id,
        `${idTramiteCertificacion}/`
      )

      const base64File = Buffer.from(file.buffer).toString('base64')
      await this.tramiteArchivoService.actualizar(
        archivo.id,
        { hash: sha256(base64File) },
        session.usuarioAuditoria,
        transaccion
      )
    }
  }

  async guardarAdjuntosDeUnPasoPeticion(
    session: SesionDto,
    idTramitePaso: string,
    files: BufferedFile[]
    // objetos: { [key: string]: string }
  ) {
    const op = async (transaccion: EntityManager) => {
      const { tramitePaso } = await this.validacionAccesoAInformacion(
        idTramitePaso,
        session,
        false,
        transaccion
      )

      if (!tramitePaso.nodo.idRecurso) {
        throw new NotFoundException(Messages.NOT_FOUND_RESOURCE)
      }

      if (tramitePaso.nodo.tipo !== NodoTipo.FORM) {
        throw new ConflictException(
          'No puede adjuntar archivos en este tipo de nodo.'
        )
      }
      ;[1].map(() => {})

      // const formulario = await this.formularioService.obtenerFormularioPorId(
      //   tramitePaso.nodo.idRecurso,
      //   transaccion
      // )

      // Extrae todos los elementos de tipo archivo de un formulario
      // const campos = filterInForm(
      //   formulario.contenedor.cuerpo.componentes,
      //   (elemento) => elemento.tipo === 'archivo'
      // )

      // Validación de archivos
      await analyzePdfForJavaScript(files)
      // this.validarArchivos(
      //   campos as CampoDto[],
      //   files as Express.Multer.File[],
      //   objetos
      // )

      await this.guardarAdjuntosDePasoTramite(
        session,
        idTramitePaso,
        files,
        transaccion
      )
    }
    return await this.tramitePasoRepository.runTransaction(op)
  }

  async obtenerArchivoPaso(
    session: SesionDto,
    idArchivo: string,
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const tramitePaso = await this.obtenerPorId(idTramitePaso, transaccion)
    if (!tramitePaso.idTramiteCertificacion) {
      throw new NotFoundException(
        'El paso no esta relacionado con ningún trámite'
      )
    }
    const idTramiteCertificacion = tramitePaso.idTramiteCertificacion
    let archivo =
      await this.tramiteArchivoService.obtenerArchivosPorClaveYIdPaso(
        idTramitePaso,
        idArchivo,
        transaccion
      )
    if (!archivo) {
      //si no existe el adjunto buscamos con el idPasoPisado
      if (tramitePaso.idPasoPisado) {
        archivo =
          await this.tramiteArchivoService.obtenerArchivosPorClaveYIdPaso(
            tramitePaso.idPasoPisado,
            idArchivo,
            transaccion
          )
      }
      if (!tramitePaso.idPasoPisado || !archivo) {
        throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
      }
    }
    const archivoMinio = await this.minioFileService.obtenerArchivo(
      this.configService.get('BUCKET_WORKFLOW') || 'tramites',
      archivo.id,
      `${idTramiteCertificacion}/`
    )
    const response: ArchivoBase64 = {
      originalname: archivo?.nombre,
      type: archivo.tipo,
      typefile: path.extname(archivo?.nombre).slice(1),
      base64: archivoMinio?.toString('base64'),
    }
    return response
  }

  async obtenerPasoPorIdCertificacionYIdNodo(
    idNodo: string,
    idtramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await this.tramitePasoRepository.obtenerPasoPorIdCertificacionYIdNodo(
      idtramiteCertificacion,
      idNodo,
      transaccion
    )
  }

  async generarCitePaso(
    idEntidad: string,
    formulario: Partial<Formulario>,
    idNodo: string,
    transaccion?: EntityManager
  ) {
    const entidadPadre = await this.entidadArbolService.obtenerEntidadRaiz(
      idEntidad,
      transaccion
    )

    const randomText = TextService.generateShortRandomText(8)
    const year = dayjs().format('YYYY')

    const CITE = `${entidadPadre.sigla}/${formulario.cite}/${randomText}/${year}`

    const formularioExistente =
      await this.formularioService.obtenerFormularioPorId(
        formulario.id!,
        transaccion
      )

    if (!formularioExistente.idEntidad) {
      throw new PreconditionFailedException('El formulario no tiene idEntidad')
    }

    const existeCite = await this.tramitePasoRepository.buscarPorCiteIdEntidad(
      CITE,
      formularioExistente.idEntidad,
      transaccion
    )

    if (existeCite) {
      return await this.generarCitePaso(
        idEntidad,
        formulario,
        idNodo,
        transaccion
      )
    }

    return CITE
  }

  async generarDocumentoPaso(idTramitePaso: string, session: SesionEntidadDto) {
    const { tramitePaso } = await this.validacionAccesoAInformacion(
      idTramitePaso,
      session,
      true
    )
    if (
      tramitePaso.nodo.tipo !== NodoTipo.FORM &&
      tramitePaso.nodo.tipo !== NodoTipo.FORM
    ) {
      throw new PreconditionFailedException(
        'El paso no pertenece a un formulario/certificado'
      )
    }

    const res =
      await this.tramiteArchivoService.obtenerFormDetallePDFPorIdTramitePaso(
        tramitePaso.id
      )
    return {
      type: res.type,
      typefile: res.typefile,
      originalname: res.originalname,
      base64: res.base64,
      aprobado: res.aprobado,
      firmado: res.firmado,
    }
  }

  async validacionAccesoAInformacion(
    idTramitePaso: string,
    session: SesionDto,
    ver: boolean, //para validar si solo quiere ver la informacion,
    transaccion?: EntityManager
  ) {
    this.logger.info([
      '------------------------VALIDAR ACCESO A LA INFORMACION---------------------',
    ])
    const tramitePaso = await this.obtenerInfoPasoPorId(
      idTramitePaso,
      transaccion
    )
    const rolesSuperiores = [RolEnum.SUPERVISOR, RolEnum.OPERADOR]
    const usuarioRol = await this.usuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum,
      transaccion
    )

    const agencias = await this.asignacionAgenciaService.obtenerAsignaciones(
      idTramitePaso,
      transaccion
    )

    if (!usuarioRol) {
      throw new PreconditionFailedException('No existe el usuario')
    }
    if (ver) {
      if (
        usuarioRol.rol.rol === RolEnum.SOLICITANTE &&
        tramitePaso.idUsuarioRol !== usuarioRol.id
      ) {
        throw new PreconditionFailedException('No puede ver este paso')
      }

      if (
        rolesSuperiores.includes(usuarioRol.rol.rol as RolEnum) &&
        agencias.length > 0 &&
        !agencias.some((agencia) => agencia.idEntidad === session.idEntidad)
      ) {
        throw new PreconditionFailedException('No puede ver este paso')
      }
    } else {
      if (tramitePaso.idUsuarioRol !== usuarioRol.id) {
        throw new PreconditionFailedException('No tiene acceso a este paso')
      }
    }
    return { usuarioRol, tramitePaso }
  }

  async generarFormularioSolicitudPdf(
    infoTramiteCertificacion: any,
    idTramiteArchivo?: string,
    transaccion?: EntityManager
  ) {
    const { idTramitePasoActual, tramite, tipo } = infoTramiteCertificacion
    //vemos si es tramiteCertificacion es test
    const esTest = tipo === TramiteCertificacionTipo.TEST
    const tramitePaso = await this.obtenerPorId(
      idTramitePasoActual,
      transaccion
    )

    // Obtener el nodo del paso
    const { idRecurso } = await this.nodoService.buscarPorId(
      tramitePaso.idNodo,
      transaccion
    )

    // Obtener el detalle del formulario
    const detalle =
      await this.tramiteArchivoService.obtenerFormDetallePorIdTramitePaso(
        tramitePaso.id,
        transaccion
      )

    // Datos generales de formulario
    const formulario = await this.formularioService.obtenerAtributosPorId(
      idRecurso!,
      transaccion
    )

    const metadata: MetadataGeneradorPdf = {
      idEntidad: tramite.entidad.id,
      vistaPrevia: false,
      esTest: esTest,
    }

    const encabezadoForm: EncabezadoFormPdf = {
      cite: tramitePaso.cite,
      nombreTramite: tramite.nombre,
    }

    const formularioPdf = await this.formularioService.obtenerFormularioPdf(
      idRecurso!,
      detalle,
      metadata,
      encabezadoForm,
      transaccion
    )

    let archivo = {
      formularioPdf: {
        base64: formularioPdf.base64,
        hash: '',
      },
    }
    if (idTramiteArchivo) {
      archivo =
        await this.tramiteArchivoService.generarPdfFormularioGuardarMinIO(
          formularioPdf,
          tramite.entidad.cierresDescendientes[0].idRaiz,
          infoTramiteCertificacion.id,
          idTramiteArchivo
        )
    }

    return { ...archivo, nombre: formulario.nombre }
  }

  async obtenerInfoPasoPorId(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const paso = await this.tramitePasoRepository.obtenerPasoPorId(
      idTramitePaso,
      transaccion
    )

    if (!paso) throw new PreconditionFailedException('No se encontró el paso')

    return paso
  }

  async obtenerProductosDeUnPaso(idTramitePaso: string) {
    const tramitePaso = await this.obtenerInfoPasoPorId(idTramitePaso)
    tramitePaso.tramiteProductos
    return await this.tramitePasoRepository.obtenerProductosDeUnPaso(
      tramitePaso.id
    )
  }

  async obtenerCertificadoPaso(
    idTramitePaso: string,
    sesion: SesionEntidadDto
  ) {
    const tramitePaso = await this.obtenerInfoPasoPorId(idTramitePaso)
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorId(
        tramitePaso.idTramiteCertificacion
      )
    if (tramitePaso.estadoBandeja !== StatusBandejaTramitePaso.CONCLUIDO) {
      throw new PreconditionFailedException('El paso sigue en procesamiento')
    }
    if (!tramiteCertificacion) {
      throw new PreconditionFailedException(
        'No se encontró el Trámite Certificación'
      )
    }

    if (sesion.usuarioAuditoria !== tramiteCertificacion.idUsuarioSolicitante) {
      throw new PreconditionFailedException('No tiene acceso a el certificado')
    }

    const base64Certificado =
      await this.tramiteArchivoService.obtenerArchivosTipoCertificadoPorIdPaso(
        tramitePaso.id
      )

    if (!base64Certificado) {
      throw new PreconditionFailedException('El paso no tiene un certificado')
    }

    return base64Certificado
  }

  @TransaccionOpcional(TramitePasoRepository)
  async obtenerFormDetallePDFPorIdTramitePaso(
    idTramitePaso: string,
    sesion: SesionDto,
    transaccion?: EntityManager
  ) {
    const usuarioRol = await this.usuarioRolRepository.obtenerPorIdUsuarioYrol(
      sesion.usuarioAuditoria,
      sesion.nombreRol as RolEnum,
      transaccion
    )

    if (!usuarioRol) {
      throw new NotFoundException(Messages.NOT_FOUND_USER_ROLE)
    }

    const tiposNodosValidos = [NodoTipo.FORM]
    const tramitePaso = await this.tramitePasoRepository.obtenerPasoPorId(
      idTramitePaso,
      transaccion
    )

    if (!tramitePaso) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }

    if (!tiposNodosValidos.includes(tramitePaso.nodo.tipo)) {
      throw new ConflictException(Messages.PDF_NOT_AVAILABLE)
    }

    const archivoFormularioPDF =
      await this.tramiteArchivoService.obtenerFormDetallePDFPorIdTramitePaso(
        tramitePaso.id,
        transaccion
      )

    return archivoFormularioPDF
  }

  async obtenerPasoNodo(id: string, transaccion?: EntityManager) {
    const tramitePaso = await this.tramitePasoRepository.obtenerPasoNodo(
      id,
      transaccion
    )

    if (!tramitePaso) {
      throw new NotFoundException('No se encontró el trámite paso')
    }

    return tramitePaso
  }

  async obtenerPasoNodoRecursoPeticion(
    id: string,
    transaccion?: EntityManager
  ) {
    const tramitePaso = await this.obtenerPorId(id)
    const nodo = await this.nodoService.buscarPorId(
      tramitePaso.idNodo,
      transaccion
    )
    const peticion = await this.peticionService.obtenerPorId(
      nodo.idRecurso!,
      transaccion
    )
    return {
      tramitePaso,
      nodo,
      peticion,
    }
  }

  async obtenerTodosLosPasosPorIdTramiteCertificacionValidacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await this.tramitePasoRepository.obtenerTodosLosPasosTramiteCertificacionValidacion(
      idTramiteCertificacion,
      transaccion
    )
  }

  /**
   * Valida un archivo según el esquema de validación definido en los campos del formulario
   * @param campos campos de tipo archivo que contiene, el esquema de validación
   * @param archivos los archivos a validar
   * @param objeto contiene la clave del archivo y el id del campo
   */
  private validarArchivos(
    campos: CampoDto[],
    archivos: Express.Multer.File[],
    objeto: Record<string, string>
  ) {
    // Agrupar archivos por campoId
    const archivosPorCampo: Record<string, Express.Multer.File[]> = {}

    for (const archivo of archivos) {
      const campoId = objeto[archivo.fieldname]
      if (!campoId) {
        throw new NotFoundException(
          'Uno o más archivos deben especificar a qué campo pertenecen.'
        )
      }

      if (!archivosPorCampo[campoId]) {
        archivosPorCampo[campoId] = []
      }
      archivosPorCampo[campoId].push(archivo)
    }

    // Validaciones por campo
    for (const [campoId, archivosCampo] of Object.entries(archivosPorCampo)) {
      const campo = campos.find((c) => c.id === campoId)
      if (!campo) {
        throw new NotFoundException(
          'No se pudo encontrar el esquema de validación para uno o más archivos.'
        )
      }

      const {
        size: maxSizeMB,
        limite,
        multiple,
        tiposPermitidos,
      } = campo.archivoConfig

      // Validar cantidad de archivos
      if (!multiple && archivosCampo.length > 1) {
        throw new BadRequestException(
          `El campo "${campo.titulo}" solo permite un archivo.`
        )
      }
      if (multiple && limite && archivosCampo.length > limite) {
        throw new BadRequestException(
          `El campo "${campo.titulo}" permite un máximo de ${limite} archivos.`
        )
      }

      for (const archivo of archivosCampo) {
        // Validar tamaño
        const maxSizeBytes = maxSizeMB * 1024 * 1024
        if (archivo.size > maxSizeBytes) {
          throw new BadRequestException(
            `El archivo "${archivo.originalname}" supera el tamaño máximo de ${maxSizeMB}MB.`
          )
        }

        // Validar tipo con MagicNumberValidator
        const validador = new MagicNumberValidator({
          fileTypes: tiposPermitidos as FileType[],
        })
        const esValido = validador.isValid(archivo)
        if (!esValido) {
          throw new BadRequestException(
            `El archivo "${archivo.originalname}" tiene un formato no permitido. Tipos permitidos: ${tiposPermitidos.join(', ')}.`
          )
        }
      }
    }
  }

  async obtenerCantidadPasosPorTipo(
    idTramiteCertificacion: string,
    tipoNodo: string,
    transaccion?: EntityManager
  ) {
    return await this.tramitePasoRepository.obtenerCantidadPasosPorTipo(
      idTramiteCertificacion,
      tipoNodo,
      transaccion
    )
  }

  async obtenerMotivoAnulacion(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const tramitePaso = await this.obtenerPorId(idTramitePaso, transaccion)
    return { motivo: tramitePaso.metadata.motivoAnulacion }
  }
}
