import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'
import xss from 'xss'

import { TransicionEstadoService } from '@/common/transitions/validar-transicion-estado.service'
import { MaquinaCredencial } from '@/common/transitions/machines/maquina-credencial'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { VaultService } from '@/core/external-services/vault/vault.service'
import { CredencialRepository } from '../repository'
import { Messages } from '@/common/constants/response-messages'
import { EntidadArbolService } from './entidad-arbol.service'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { FiltroCredencialDto } from '../dtos'
import { Credencial } from '../entity'
import { CredencialEstado, TipoCredencial } from '../constants'
import { BaseService } from '@/common/base'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { ConfigService } from '@nestjs/config'
import { AesEncryptService } from '@/common/lib/encrypt.service'
import { FirmadorService } from '@/core/external-services/firmador/firmador.service'
import { TextService } from '@/common/lib/text.service'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import {
  ActualizarCredencialDto,
  CrearCertificadoDto,
  CrearCredencialDto,
  CredencialDto,
} from '../dtos'
import { isValidPEM } from '../util/peticion'
import { UtilService } from '@/common/lib/util.service'

@Injectable()
export class CredencialService extends BaseService {
  constructor(
    @Inject(CredencialRepository)
    private credencialRepository: CredencialRepository,
    private readonly configService: ConfigService,
    private readonly vaultService: VaultService,
    private readonly entidadArbolService: EntidadArbolService,
    private readonly firmadorService: FirmadorService,
    private readonly minioFileService: FileMinIOService
  ) {
    super()
  }

  @TransaccionOpcional(CredencialRepository)
  async obtenerCredencialPorId(
    idCredencial: string,
    transaccion?: EntityManager
  ) {
    const credencial = await this.credencialRepository.obtenerPorId(
      idCredencial,
      transaccion
    )
    if (!credencial) throw new NotFoundException(Messages.NOT_FOUND_CREDENTIAL)

    return credencial
  }

  @TransaccionOpcional(CredencialRepository)
  async obtenerCredencialDecifradaPorId(
    idCredencial: string,
    transaccion?: EntityManager
  ) {
    const credencial =
      await this.credencialRepository.obtenerPorIdParaDescifrar(
        idCredencial,
        transaccion
      )
    if (!credencial) throw new NotFoundException(Messages.NOT_FOUND_CREDENTIAL)

    const entidad = await this.entidadArbolService.obtenerArbolEntidad(
      credencial.idEntidad,
      transaccion
    )
    const credencialDesencriptado =
      await this.vaultService.desencriptarConLlaveEntidad({
        idEntidad: entidad.idRaiz,
        data: credencial.credencial,
      })
    credencial.credencial = credencialDesencriptado
    return credencial
  }

  async obtenerCertificadoPorId(
    idCertificado: string,
    transaccion?: EntityManager
  ) {
    const certificado = await this.credencialRepository.obtenerCertificadoPorId(
      idCertificado,
      transaccion
    )
    if (!certificado) throw new NotFoundException(Messages.NOT_FOUND_CREDENTIAL)

    return certificado
  }

  async obtenerCredencialPorIdYEntidad(
    idCredencial: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const credencial = await this.credencialRepository.obtenerPorIdYEntidad(
      idCredencial,
      idEntidad,
      transaccion
    )
    if (!credencial) throw new NotFoundException(Messages.NOT_FOUND_CREDENTIAL)

    return credencial
  }

  @TransaccionOpcional(CredencialRepository)
  async obtenerPorId(
    idEntidad: string,
    idCredencial: string,
    transaccion?: EntityManager
  ) {
    const credencial = await this.obtenerCredencialPorIdYEntidad(
      idCredencial,
      idEntidad,
      transaccion
    )

    const entidad = await this.entidadArbolService.obtenerArbolEntidad(
      idEntidad,
      transaccion
    )

    const credencialDesencriptado =
      await this.vaultService.desencriptarConLlaveEntidad({
        idEntidad: entidad.idRaiz,
        data: credencial.credencial,
      })
    credencial.credencial = credencialDesencriptado
    return credencial
  }

  async listarConFiltros(
    filtroCredencialDto: FiltroCredencialDto,
    sesion: SesionEntidadDto
  ): Promise<[Credencial[], number]> {
    await this.entidadArbolService.obtenerArbolEntidad(sesion.idEntidad)

    const listado = await this.credencialRepository.listarConFiltros(
      sesion.idEntidad,
      filtroCredencialDto
    )

    return listado
  }

  async listar(sesion: SesionEntidadDto, tiposCredencial: TipoCredencial[]) {
    return await this.credencialRepository.listar(
      sesion.idEntidad,
      tiposCredencial
    )
  }

  @TransaccionOpcional(CredencialRepository)
  async crear(
    credencialDto: CrearCredencialDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const credencialNuevo = TextService.decodeBase64(
      credencialDto.credencial || ''
    )

    // Sanitizar los datos de la credencial
    const credencialSanitizada = xss(credencialNuevo)

    if (
      credencialDto.tipo === TipoCredencial.LLAVE &&
      !isValidPEM(credencialSanitizada)
    ) {
      throw new BadRequestException('Formato de llave inválido')
    }

    const entidad = await this.entidadArbolService.obtenerArbolEntidad(
      sesion.idEntidad,
      transaccion
    )

    const codigo =
      credencialDto.codigo ?? TextService.generateShortRandomText(10)

    const jsonEncriptado = await this.vaultService.encriptarConLlaveEntidad({
      idEntidad: entidad.idRaiz,
      data: credencialSanitizada,
    })
    const crearCredencial: CredencialDto = {
      nombre: credencialDto.nombre,
      descripcion: credencialDto.descripcion,
      tipo: credencialDto.tipo,
      credencial: jsonEncriptado,
      idEntidad: sesion.idEntidad,
      codigo,
    }
    const resultado = await this.credencialRepository.crear(
      crearCredencial,
      sesion.usuarioAuditoria,
      transaccion
    )
    return { id: resultado.id }
  }

  @TransaccionOpcional(CredencialRepository)
  async actualizarDatos(
    idCredencial: string,
    credencialDto: ActualizarCredencialDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const credencial = await this.obtenerCredencialPorIdYEntidad(
      idCredencial,
      sesion.idEntidad,
      transaccion
    )

    const credencialNuevo = TextService.decodeBase64(
      credencialDto.credencial || ''
    )

    // Sanitizar los datos de la credencial
    const credencialSanitizada = xss(credencialNuevo)

    const actualizarDatos: ActualizarCredencialDto = {}

    // Manejar el caso donde el estado es PUBLICADO
    if (credencial.estado === CredencialEstado.PUBLICADO) {
      if (
        credencial.tipo === TipoCredencial.LLAVE &&
        !isValidPEM(credencialSanitizada)
      ) {
        throw new BadRequestException('Formato de llave inválido')
      }

      if (credencialDto.descripcion) {
        actualizarDatos.descripcion = credencialDto.descripcion
      } else {
        actualizarDatos.descripcion = ''
      }

      // Encriptar credencial solo si se proporciona
      if (credencialNuevo) {
        const entidad = await this.entidadArbolService.obtenerArbolEntidad(
          sesion.idEntidad,
          transaccion
        )
        actualizarDatos.credencial =
          await this.vaultService.encriptarConLlaveEntidad({
            idEntidad: entidad.idRaiz,
            data: credencialNuevo,
          })
      }
    } else {
      // Validar llave
      if (
        credencialDto.tipo === TipoCredencial.LLAVE &&
        !isValidPEM(credencialSanitizada)
      ) {
        throw new BadRequestException('Formato de llave inválido')
      }
      // Si el estado es distinto de PUBLICADO, se pueden modificar todos los campos
      actualizarDatos.descripcion = credencialDto.descripcion || ''
      actualizarDatos.nombre = credencialDto.nombre
      actualizarDatos.tipo = credencialDto.tipo

      // Encriptar credencial solo si se proporciona
      if (credencialNuevo) {
        const entidad = await this.entidadArbolService.obtenerArbolEntidad(
          sesion.idEntidad,
          transaccion
        )
        actualizarDatos.credencial =
          await this.vaultService.encriptarConLlaveEntidad({
            idEntidad: entidad.idRaiz,
            data: credencialNuevo,
          })
      }
    }

    await this.credencialRepository.actualizar(
      credencial.id,
      actualizarDatos,
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: credencial.id }
  }

  @TransaccionOpcional(CredencialRepository)
  async publicar(
    idCredencial: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const credencial = await this.obtenerCredencialPorIdYEntidad(
      idCredencial,
      sesion.idEntidad,
      transaccion
    )
    const maquinaCredencial = new MaquinaCredencial(credencial.estado)
    const transicionEstado = TransicionEstadoService.validarTransicion(
      maquinaCredencial,
      transicion
    )
    if (credencial.tipo === TipoCredencial.CERTIFICADO) {
      await this.validarExpiracionCertificadoP12(idCredencial, {
        contrasena: credencial.contrasena || '',
        id: credencial.id,
        idEntidad: sesion.idEntidad,
        credencial: credencial.credencial,
      })
    }

    await this.credencialRepository.actualizar(
      credencial.id,
      { estado: transicionEstado },
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: credencial.id }
  }

  @TransaccionOpcional(CredencialRepository)
  async despublicar(
    idCredencial: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const credencial = await this.obtenerCredencialPorIdYEntidad(
      idCredencial,
      sesion.idEntidad,
      transaccion
    )

    const maquinaCredencial = new MaquinaCredencial(credencial.estado)
    const transicionEstado = TransicionEstadoService.validarTransicion(
      maquinaCredencial,
      transicion
    )

    const enUso = await this.credencialEnUso(
      idCredencial,
      sesion.idEntidad,
      transaccion
    )

    if (enUso) throw new NotFoundException(Messages.CREDENTIAL_IN_USE)

    await this.credencialRepository.actualizar(
      credencial.id,
      { estado: transicionEstado },
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: credencial.id }
  }

  @TransaccionOpcional(CredencialRepository)
  async borrar(
    idCredencial: string,
    transicion: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const credencial = await this.obtenerCredencialPorIdYEntidad(
      idCredencial,
      sesion.idEntidad,
      transaccion
    )

    const maquinaCredencial = new MaquinaCredencial(credencial.estado)
    const transicionEstado = TransicionEstadoService.validarTransicion(
      maquinaCredencial,
      transicion
    )

    await this.credencialRepository.actualizar(
      credencial.id,
      { estado: transicionEstado },
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: credencial.id }
  }

  async credencialEnUso(
    idCredencial: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const credencial = await this.credencialRepository.credencialEnUso(
      idCredencial,
      idEntidad,
      transaccion
    )
    return credencial.length > 0 ? credencial : undefined
  }

  @TransaccionOpcional(CredencialRepository)
  async crearCertificado(
    credencialDto: CrearCertificadoDto,
    sesion: SesionEntidadDto,
    file: BufferedFile,
    transaccion?: EntityManager
  ) {
    const base64File = Buffer.from(file.buffer).toString('base64')

    const contrasenaNueva = TextService.decodeBase64(
      credencialDto.contrasena || ''
    )
    // Verificamos que la contraseña del certificado sea correcta
    if (
      !(await this.firmadorService.verificarPasswordCertificado({
        certificadoBase64: base64File,
        certificadoPassword: AesEncryptService.encrypt(contrasenaNueva),
      }))
    ) {
      throw new PreconditionFailedException(Messages.VERIFIED_CREDENTIAL)
    }
    // Validamos que el certificado no este expirado
    UtilService.validarCertificadoP12(file.buffer as Buffer, contrasenaNueva)

    const entidad = await this.entidadArbolService.obtenerArbolEntidad(
      sesion.idEntidad,
      transaccion
    )

    const credencial: CredencialDto = {
      nombre: credencialDto.nombre,
      descripcion: credencialDto.descripcion,
      idEntidad: sesion.idEntidad,
      tipo: TipoCredencial.CERTIFICADO,
      contrasena: AesEncryptService.encrypt(contrasenaNueva),
      codigo: TextService.generateShortRandomText(10),
      credencial: '',
    }

    const credencialCreado = await this.credencialRepository.crear(
      credencial,
      sesion.usuarioAuditoria,
      transaccion
    )

    const { hash } = await this.minioFileService.guardarArchivoEncriptado(
      this.configService.get('BUCKET_FILES') || 'archivos',
      base64File,
      entidad.idRaiz,
      credencialCreado.id,
      `${sesion.idEntidad}/`
    )

    // Se actualiza el credencial encriptado
    await this.credencialRepository.actualizar(
      credencialCreado.id,
      { credencial: hash },
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: credencialCreado.id }
  }

  @TransaccionOpcional(CredencialRepository)
  async actualizarDatosCertificado(
    idCredencial: string,
    credencialDto: ActualizarCredencialDto,
    sesion: SesionEntidadDto,
    files: BufferedFile[],
    transaccion?: EntityManager
  ) {
    const credencial = await this.obtenerCredencialPorIdYEntidad(
      idCredencial,
      sesion.idEntidad,
      transaccion
    )
    const actualizarDatos: ActualizarCredencialDto = {}

    // Manejar el caso donde el estado es PUBLICADO
    if (credencial.estado === CredencialEstado.PUBLICADO) {
      if (credencialDto.descripcion) {
        actualizarDatos.descripcion = credencialDto.descripcion
      }

      // Encriptar credencial solo si se proporciona
      if (credencialDto.credencial) {
        const entidad = await this.entidadArbolService.obtenerArbolEntidad(
          sesion.idEntidad,
          transaccion
        )
        actualizarDatos.credencial =
          await this.vaultService.encriptarConLlaveEntidad({
            idEntidad: entidad.idRaiz,
            data: credencialDto.credencial,
          })
      }
    } else {
      // Si el estado es distinto de PUBLICADO, se pueden modificar todos los campos
      actualizarDatos.descripcion = credencialDto.descripcion
      actualizarDatos.nombre = credencialDto.nombre

      // Encriptar credencial solo si se proporciona
      if (credencialDto.credencial) {
        const entidad = await this.entidadArbolService.obtenerArbolEntidad(
          sesion.idEntidad,
          transaccion
        )
        actualizarDatos.credencial =
          await this.vaultService.encriptarConLlaveEntidad({
            idEntidad: entidad.idRaiz,
            data: credencialDto.credencial,
          })
      }
    }

    const contrasenaNueva = TextService.decodeBase64(
      credencialDto.contrasena || ''
    )

    const file = files[0]
    if (file) {
      const base64File = Buffer.from(file.buffer).toString('base64')
      // Verificamos que la contraseña del certificado sea correcta
      if (
        !(await this.firmadorService.verificarPasswordCertificado({
          certificadoBase64: base64File,
          certificadoPassword: AesEncryptService.encrypt(contrasenaNueva),
        }))
      ) {
        throw new PreconditionFailedException(Messages.VERIFIED_CREDENTIAL)
      }
      // Validamos que el certificado no este expirado
      UtilService.validarCertificadoP12(file.buffer as Buffer, contrasenaNueva)
      const entidad = await this.entidadArbolService.obtenerArbolEntidad(
        sesion.idEntidad,
        transaccion
      )

      const { hash } = await this.minioFileService.guardarArchivoEncriptado(
        this.configService.get('BUCKET_FILES') || 'archivos',
        base64File,
        entidad.idRaiz,
        credencial.id,
        `${sesion.idEntidad}/`,
        credencial.credencial
      )

      actualizarDatos.credencial = hash
      actualizarDatos.contrasena = AesEncryptService.encrypt(contrasenaNueva)
    }
    await this.credencialRepository.actualizar(
      credencial.id,
      actualizarDatos,
      sesion.usuarioAuditoria,
      transaccion
    )
    return { id: credencial.id }
  }

  async obtenerPorCodigo(
    codigo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.credencialRepository.obtenerPorCodigo(
      codigo,
      idEntidad,
      transaccion
    )
  }

  async validarExpiracionCertificadoP12(
    idCredencial: string,
    credencialParam?: {
      id: string
      idEntidad: string
      credencial: string
      contrasena: string
    }
  ) {
    let credencial
    if (credencialParam) {
      credencial = credencialParam
    } else {
      credencial = await this.obtenerCertificadoPorId(idCredencial)
    }
    const entidad = await this.entidadArbolService.obtenerEntidadRaiz(
      credencial.idEntidad
    )
    const certificadoBase64 =
      await this.minioFileService.obtenerArchivoEncriptado(
        this.configService.get('BUCKET_FILES') || 'archivos',
        credencial.credencial,
        entidad.id,
        credencial.id,
        `${credencial.idEntidad}/`
      )
    const contrasenaDescifrada = AesEncryptService.decrypt(
      credencial.contrasena || ''
    )
    const certificadoBuffer = Buffer.from(certificadoBase64, 'base64')
    UtilService.validarCertificadoP12(certificadoBuffer, contrasenaDescifrada)
  }
}
