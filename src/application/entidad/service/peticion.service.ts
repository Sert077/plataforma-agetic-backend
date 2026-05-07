import { HttpService } from '@nestjs/axios'
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  PreconditionFailedException,
  ServiceUnavailableException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { AxiosError, AxiosRequestConfig } from 'axios'
import { firstValueFrom } from 'rxjs'
import { EntityManager } from 'typeorm'

import { BaseService } from '@/common/base'
import { CategoriaPeticion, USUARIO_SISTEMA } from '@/common/constants'
import { Messages } from '@/common/constants/response-messages'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { SanitizacionJsonService } from '@/common/lib/json-sanitizer.service'
import { MaquinaPeticion } from '@/common/transitions/machines/maquina-peticion'
import { TransicionEstadoService } from '@/common/transitions/validar-transicion-estado.service'
import { SegipService } from '@/core/external-services/iop/segip/segip.service'
import { PeticionEstado, TipoCredencial, TipoPeticionEnum } from '../constants'
import {
  ActualizarPeticionDto,
  CrearPeticionDto,
  FiltroPeticionDto,
  PeticionDto,
  ServicioDto,
  ActualizarPeticionPublicadoDto,
  RecuperacionConfigDto,
} from '../dtos'
import { Peticion } from '../entity/peticion.entity'
import {
  CodigoServicio,
  crearTemplatePeticionSegip,
} from '../template/servicios-internos'
import {
  generarRutaDinamica,
  isSuccessStatusCode,
  isValidPEM,
} from '../util/peticion'
import { CredencialService } from './credencial.service'
import { UrlValidacionService } from './url-validacion.service'
import { TextService } from '@/common/lib/text.service'
import { mapearObjeto } from '@/common/utils/mapper'
import { EvaluadorExpresionService } from './evaluador-expresion.service'
import { RespuestaPeticion } from '../interface/respuesta-peticion.interface'
import { FormularioRepository, PeticionRepository } from '../repository'
import { CifradorHibridoService } from './cifrador-hibrido.service'
import { ServicioCifradoDto } from '../dtos/peticion.dto'
import { EntidadArbolService } from './entidad-arbol.service'
import { UtilService } from '@/common/lib/util.service'

@Injectable()
export class PeticionService extends BaseService {
  constructor(
    @Inject(PeticionRepository)
    private readonly peticionRepository: PeticionRepository,
    @Inject(FormularioRepository)
    private readonly formularioRepository: FormularioRepository,
    private readonly httpService: HttpService,
    private readonly credencialService: CredencialService,
    private readonly configService: ConfigService,
    private readonly segipService: SegipService,
    private readonly evaluadorExpresionService: EvaluadorExpresionService,
    private readonly cifradorHibridoService: CifradorHibridoService,
    private readonly entidadArbolService: EntidadArbolService
  ) {
    super()
  }

  async obtenerPorId(idPeticion: string, transaccion?: EntityManager) {
    const peticion = await this.peticionRepository.obtenerPorId(
      idPeticion,
      transaccion
    )
    if (!peticion) {
      throw new NotFoundException(Messages.NOT_FOUND_PETITION)
    }
    return peticion
  }

  async obtenerPorIdYEntidad(
    idPeticion: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const peticion = await this.peticionRepository.obtenerPorIdYEntidad(
      idPeticion,
      idEntidad,
      transaccion
    )
    if (!peticion) throw new NotFoundException(Messages.NOT_FOUND_PETITION)

    return peticion
  }

  async listar(
    filtroPeticionDto: FiltroPeticionDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const peticiones = await this.peticionRepository.listar(
      sesion.idEntidad,
      filtroPeticionDto,
      transaccion
    )
    const peticionesNuevo = peticiones[0].map((pet) => {
      return {
        id: pet.id,
        estado: pet.estado,
        titulo: pet.titulo,
        descripcion: pet.descripcion,
        categoria: pet.categoria,
        urlBase: pet.urlBase,
        urlRecurso: pet.urlRecurso,
        metodo: pet.metodo,
        tipo: pet.tipo,
        accion: pet.configuracion.accion,
        configuracion: { iop: pet.configuracion?.iop },
      }
    })
    return [peticionesNuevo, peticiones[1]]
  }

  async crear(
    peticionDto: CrearPeticionDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    // Validamos la expresión
    this.evaluadorExpresionService.validarExpresionesJson(peticionDto)
    const esCifrado = peticionDto.tipo === TipoPeticionEnum.CIFRADO
    const iopConfig = peticionDto.configuracion.iop
    if (esCifrado && !iopConfig) {
      throw new BadRequestException(
        'Propiedad configuracion.iop es requerida para servicio cifrado.'
      )
    }

    UrlValidacionService.validateUrls(
      peticionDto.urlBase,
      peticionDto.urlRecurso,
      peticionDto.urlEstado
    )

    // Sanitizar las propiedades necesarias
    const parametrosSanitizados = SanitizacionJsonService.sanitizarJsonObject(
      peticionDto.parametros
    )
    const parametrosRutaSanitizados =
      SanitizacionJsonService.sanitizarJsonObject(peticionDto.parametrosRuta)
    const bodySanitizado = SanitizacionJsonService.sanitizarJsonObject(
      peticionDto.body
    )
    const respuestaSanitizada = SanitizacionJsonService.sanitizarJsonObject(
      peticionDto.respuesta
    )
    const configuracionSanitizada = SanitizacionJsonService.sanitizarJsonObject(
      peticionDto.configuracion
    )
    const respuestaPeticionSanitizada =
      SanitizacionJsonService.sanitizarJsonObject(peticionDto.respuestaPeticion)

    const codigo = peticionDto.codigo ?? TextService.generateShortRandomText(10)

    const nuevaPeticion = new PeticionDto()
    nuevaPeticion.titulo = peticionDto.titulo
    nuevaPeticion.descripcion = peticionDto.descripcion
    nuevaPeticion.tipo = peticionDto.tipo
    nuevaPeticion.categoria = peticionDto.categoria
    nuevaPeticion.urlBase = peticionDto.urlBase
    nuevaPeticion.urlRecurso = peticionDto.urlRecurso ?? ''
    nuevaPeticion.urlEstado = peticionDto.urlEstado
    nuevaPeticion.metodo = peticionDto.metodo
    nuevaPeticion.encabezados = peticionDto.encabezados
    nuevaPeticion.parametros = parametrosSanitizados
    nuevaPeticion.parametrosRuta = parametrosRutaSanitizados
    nuevaPeticion.body = bodySanitizado
    nuevaPeticion.respuesta = respuestaSanitizada
    nuevaPeticion.configuracion = configuracionSanitizada
    nuevaPeticion.respuestaPeticion = respuestaPeticionSanitizada
    nuevaPeticion.idEntidad = sesion.idEntidad
    nuevaPeticion.codigo = codigo

    const peticion = await this.peticionRepository.crear(
      nuevaPeticion,
      sesion.usuarioAuditoria,
      transaccion
    )

    return peticion
  }

  @TransaccionOpcional(PeticionRepository)
  async crearServicioSegip(
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const credencial = await this.credencialService.crear(
      {
        nombre: 'Token SEGIP',
        descripcion: 'Token del servicio de SEGIP',
        credencial: '',
        tipo: TipoCredencial.TOKEN,
      },
      sesion,
      transaccion
    )

    const templatePeticionSegip = crearTemplatePeticionSegip({
      urlBase:
        this.configService.get('IOP_SEGIP_URL') ??
        'https://interoperabilidad.agetic.gob.bo/fake/segip',
      idCredencial: credencial.id,
      idEntidad: sesion.idEntidad,
    })

    const peticion = await this.peticionRepository.crear(
      templatePeticionSegip,
      USUARIO_SISTEMA,
      transaccion
    )
    return peticion
  }

  @TransaccionOpcional(PeticionRepository)
  async actualizar(
    idPeticion: string,
    peticionDto: ActualizarPeticionDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    // Validamos la expresión
    this.evaluadorExpresionService.validarExpresionesJson(peticionDto)
    const peticion = await this.obtenerPorIdYEntidad(
      idPeticion,
      sesion.idEntidad,
      transaccion
    )

    if (peticion.estado === PeticionEstado.PUBLICADO) {
      const esRecuperacion =
        peticionDto.categoria === CategoriaPeticion.RECUPERACION

      const configuracion = {
        ...peticion.configuracion,
        mensajes: esRecuperacion
          ? {
              ...(peticionDto.configuracion as RecuperacionConfigDto)?.mensajes,
            }
          : undefined,
      }

      await this.peticionRepository.actualizar(
        peticion.id,
        {
          urlBase: peticionDto.urlBase,
          configuracion,
        } as ActualizarPeticionPublicadoDto,
        sesion.usuarioAuditoria,
        transaccion
      )
    } else {
      const peticionInactivo = peticionDto as ActualizarPeticionDto
      SanitizacionJsonService.sanitizarJsonObject(
        peticionInactivo.configuracion
      )
      await this.peticionRepository.actualizar(
        peticion.id,
        peticionInactivo,
        sesion.usuarioAuditoria,
        transaccion
      )
    }

    return { id: peticion.id }
  }

  @TransaccionOpcional(PeticionRepository)
  async publicar(
    idPeticion: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const peticion = await this.obtenerPorIdYEntidad(
      idPeticion,
      sesion.idEntidad,
      transaccion
    )

    const maquinaPeticion = new MaquinaPeticion(peticion.estado)
    const nuevoEstado = TransicionEstadoService.validarTransicion(
      maquinaPeticion,
      transicion
    )

    await this.peticionRepository.actualizar(
      peticion.id,
      { estado: nuevoEstado },
      sesion.usuarioAuditoria,
      transaccion
    )
    return { id: peticion.id }
  }

  @TransaccionOpcional(PeticionRepository)
  async despublicar(
    idPeticion: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const montoServiciosUsados =
      await this.formularioRepository.buscarMontoServicio(
        idPeticion,
        transaccion
      )
    if (montoServiciosUsados) {
      throw new PreconditionFailedException(
        'No se puede desplublicar, existen formularios/flujos publicados usando el servicio'
      )
    }
    const peticion = await this.obtenerPorIdYEntidad(
      idPeticion,
      sesion.idEntidad,
      transaccion
    )

    const enUso = await this.servicioEnUso(
      peticion.id,
      sesion.idEntidad,
      transaccion
    )

    if (enUso)
      throw new NotFoundException(
        'El servicio esta siendo usado en uno o más formularios publicados'
      )

    const maquinaPeticion = new MaquinaPeticion(peticion.estado)
    const nuevoEstado = TransicionEstadoService.validarTransicion(
      maquinaPeticion,
      transicion
    )
    await this.peticionRepository.actualizar(
      peticion.id,
      { estado: nuevoEstado },
      sesion.usuarioAuditoria,
      transaccion
    )
    return { id: peticion.id }
  }

  async servicioEnUso(
    idServicio: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const servicio = await this.peticionRepository.servicioEnUso(
      idServicio,
      idEntidad,
      transaccion
    )
    return servicio.length > 0 ? servicio : undefined
  }

  @TransaccionOpcional(PeticionRepository)
  async borrar(
    idPeticion: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const peticion = await this.obtenerPorIdYEntidad(
      idPeticion,
      sesion.idEntidad,
      transaccion
    )

    const maquinaPeticion = new MaquinaPeticion(peticion.estado)
    const nuevoEstado = TransicionEstadoService.validarTransicion(
      maquinaPeticion,
      transicion
    )
    await this.peticionRepository.actualizar(
      peticion.id,
      { estado: nuevoEstado },
      sesion.usuarioAuditoria,
      transaccion
    )
    return { id: peticion.id }
  }

  async ejecutarPeticion(
    idEntidad: string,
    servicioDto: ServicioDto,
    transaccion?: EntityManager
  ): Promise<RespuestaPeticion> {
    const {
      url,
      metodo,
      encabezados = [],
      parametros,
      parametrosRuta,
      body,
    } = servicioDto

    // Validamos que el cuerpo de la petición no supere el tamaño configurado
    if (!UtilService.validacionTamanoCuerpoPeticion(body)) {
      throw new BadRequestException(
        'El tamaño del cuerpo de la petición es demasiado grande, verifique e intente nuevamente'
      )
    }

    const headers: Record<string, string> = {}

    for (const encabezado of encabezados) {
      const { clave, valor, dinamico } = encabezado
      if (dinamico) {
        const credencial = await this.obtenerCredencialPorId(
          idEntidad,
          valor,
          transaccion
        )
        headers[clave] = credencial
      } else {
        headers[clave] = valor
      }
    }

    const rutaGenerada = generarRutaDinamica(parametrosRuta, url)

    const config: AxiosRequestConfig = {
      url: rutaGenerada,
      headers,
      method: metodo,
      data: body,
      params: parametros,
    }

    let response: any
    let respuesta: RespuestaPeticion
    const startTime = Date.now()

    try {
      response = await firstValueFrom(this.httpService.request(config))
      const endTime = Date.now()

      respuesta = {
        headers: response.headers,
        codigo: response.status,
        estado: response.statusText,
        tiempo: endTime - startTime,
        datos: response.data,
      }
    } catch (error) {
      const endTime = Date.now()

      if (!error.isAxiosError) {
        throw new InternalServerErrorException('¡Ocurrió un error inesperado!')
      }

      const axiosError = error as AxiosError
      const errorResponse = axiosError.response

      if (!errorResponse) {
        this.logger.error(error.message)
        throw new ServiceUnavailableException(
          'No se recibió respuesta del servicio externo.'
        )
      }

      // El servicio respondio con un error (e.g. 400, 500)
      respuesta = {
        headers: errorResponse.headers,
        codigo: errorResponse.status,
        estado: errorResponse.statusText,
        tiempo: endTime - startTime,
        datos: errorResponse.data,
      }
    }

    return respuesta
  }

  async ejecutarPeticionCifrado(
    idEntidad: string,
    servicioDto: ServicioCifradoDto,
    transaccion?: EntityManager
  ): Promise<RespuestaPeticion> {
    const { encabezados = [], body, llaves, ref, ...rest } = servicioDto
    const { llavePublicaPublicador, llavePrivadaConsumidor } = llaves

    if (!UtilService.validacionTamanoCuerpoPeticion(body)) {
      throw new BadRequestException(
        'El tamaño del cuerpo de la petición es demasiado grande, verifique e intente nuevamente'
      )
    }

    const myPrivateKeyPem = await this.obtenerCredencialPorId(
      idEntidad,
      llavePrivadaConsumidor,
      transaccion
    )

    if (!isValidPEM(myPrivateKeyPem)) {
      throw new BadRequestException('Llave privada inválida')
    }

    const publicKeyPem = await this.obtenerCredencialPorId(
      idEntidad,
      llavePublicaPublicador,
      transaccion
    )

    if (!isValidPEM(publicKeyPem)) {
      throw new BadRequestException('Llave pública inválida')
    }

    const entidadPadre = await this.entidadArbolService.obtenerEntidadPadre(
      idEntidad,
      transaccion
    )

    const { firma, bodyIop } = this.cifradorHibridoService.cifrar(
      JSON.stringify(body),
      {
        ref: {
          ...ref,
          idEntidadConsumidora: String(entidadPadre.idEntidadGobBo),
        },
        publicKeyPem,
        myPrivateKeyPem,
      }
    )

    const mergedHeaders = [
      ...encabezados,
      {
        clave: 'Firma',
        valor: firma,
        dinamico: false,
      },
    ]

    const response = await this.ejecutarPeticion(
      idEntidad,
      {
        ...rest,
        encabezados: mergedHeaders,
        body: bodyIop,
      },
      transaccion
    )

    let datos = response.datos

    if (datos.dat) {
      const firmaRespuesta = response.headers['x-response-signature']

      const esValido = this.cifradorHibridoService.verificar(
        publicKeyPem,
        datos,
        firmaRespuesta
      )

      if (!esValido) {
        throw new PreconditionFailedException(
          'No se pudo verificar la respuesta.'
        )
      }

      const datosDescifrados = await this.cifradorHibridoService.descifrar(
        datos.dat,
        myPrivateKeyPem
      )

      datos = JSON.parse(datosDescifrados)
    }

    return { ...response, datos }
  }

  async ejecutarServicio(
    idEntidad: string,
    servicioDto: ServicioDto,
    transaccion?: EntityManager
  ) {
    const esSegip = servicioDto.codigo === CodigoServicio.SEGIP

    const paramsSegip = esSegip
      ? { parametros: this.segipService.obtenerParametros(servicioDto.body) }
      : {}

    const response = await this.ejecutarPeticion(
      idEntidad,
      { ...servicioDto, ...paramsSegip },
      transaccion
    )

    if (!isSuccessStatusCode(response.codigo)) {
      const mensajeError =
        response.datos?.mensaje ||
        response.datos?.message ||
        'El servicio externo devolvió un error.'
      throw new BadRequestException(mensajeError)
    }

    const respuesta = esSegip
      ? this.segipService.validarRespuesta(
          response.datos.ConsultaDatoPersonaContrastacionResult
        )
      : response.datos

    return respuesta
  }

  async ejecutarServicioCifrado(
    idEntidad: string,
    servicioDto: ServicioCifradoDto,
    transaccion?: EntityManager
  ) {
    const response = await this.ejecutarPeticionCifrado(
      idEntidad,
      servicioDto,
      transaccion
    )

    if (!isSuccessStatusCode(response.codigo)) {
      const mensajeError =
        response.datos?.mensaje ||
        response.datos?.message ||
        'El servicio externo devolvió un error.'
      throw new BadRequestException(mensajeError)
    }

    return response.datos
  }

  evaluarRespuesta(respuesta: any, peticion: Peticion) {
    const mapeoConfig = peticion.configuracion.evaluador.mapeoConfig
    const expresion = peticion.configuracion.evaluador.expresion
    const contexto = mapearObjeto(respuesta, mapeoConfig)
    const mensajeError = peticion.configuracion?.mensajes?.error

    const { evaluacion: contrastacionExitosa, valido } =
      this.evaluadorExpresionService.evaluarExpresion(expresion, contexto)

    if (!valido) {
      throw new ConflictException(
        'EVALUADOR:: Ocurrió un error de configuración. Contáctese con soporte técnico.'
      )
    }
    if (!contrastacionExitosa) {
      throw new NotFoundException(
        mensajeError ? mensajeError : Messages.ERROR_EVALUACION
      )
    }
  }

  evaluarNotificacion(respuesta: any, peticion: Peticion) {
    const mapeoConfig =
      peticion.configuracion.notificacion.evaluador.mapeoConfig
    const expresion = peticion.configuracion.notificacion.evaluador.expresion

    const contexto = mapearObjeto(respuesta, mapeoConfig)

    const { evaluacion: contrastacionExitosa, valido } =
      this.evaluadorExpresionService.evaluarExpresion(expresion, contexto)

    if (!valido) {
      throw new ConflictException(
        'EVALUADOR:: Ocurrió un error de configuración. Contáctese con soporte técnico.'
      )
    }
    if (!contrastacionExitosa) {
      throw new NotFoundException(Messages.ERROR_EVALUACION)
    }
    return contexto
  }

  async obtenerCredencialPorId(
    idEntidad: string,
    idCredencial: string,
    transaccion?: EntityManager
  ) {
    const credencial = await this.credencialService.obtenerPorId(
      idEntidad,
      idCredencial,
      transaccion
    )
    return credencial?.credencial
  }

  async obtenerPorCodigo(
    codigo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.peticionRepository.obtenerPorCodigo(
      codigo,
      idEntidad,
      transaccion
    )
  }
}
