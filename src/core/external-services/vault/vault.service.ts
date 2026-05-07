import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import { TextService } from '../../../common/lib/text.service'
import { RabbitMQService } from '../broker/broker.service'
import { CifradoEnum, SecretoEntidadEnum, SecretoEnum } from './vault.enum'
import { BaseService } from '../../../common/base'
import { SecretoDto } from './dto/secreto.dto'
import {
  Cifrado,
  CifrarData,
  ConfiguracionClave,
  CrearClaveCifrado,
  DescifrarData,
  GenerarClaveDatos,
  ReempaquetarData,
  RotarClaveManual,
} from './dto/cifrado.dto'

@Injectable()
export class VaultService extends BaseService {
  constructor(
    private readonly brokerService: RabbitMQService,
    private configService: ConfigService
  ) {
    super()
  }

  config() {
    return {
      exchange: `${this.configService.get('RABBITMQ_EXCHANGE')}`,
      queue: `${this.configService.get('RABBITMQ_QUEUE')}`,
      key: `${this.configService.get('RABBITMQ_KEY')}`,
    }
  }

  async crearSecretoEntidad(idEntidad: string) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: SecretoEntidadEnum.CREAR,
      data: {
        ruta: idEntidad,
      },
    })) as object
    return this.valida(respuesta)
  }

  async encriptarConLlaveEntidad(params: {
    idEntidad: string
    data: any
  }): Promise<string> {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: SecretoEntidadEnum.ENCRIPTAR,
      data: params,
    })) as object
    const datos = this.valida(respuesta)
    return datos['ciphertext']
  }

  async desencriptarConLlaveEntidad(params: {
    idEntidad: string
    data: string
  }) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: SecretoEntidadEnum.DESENCRIPTAR,
      data: params,
    })) as object
    const datos = this.valida(respuesta)
    const base64 = datos['plaintext']
    const textoPlano = TextService.base64ToString(base64)
    return JSON.parse(textoPlano).data
  }

  valida(data: object) {
    if (data['estado']) {
      return data
    }
    throw new PreconditionFailedException(data['error'])
  }

  async obtenerSecretos(data: SecretoDto) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: SecretoEnum.OBTENER,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async crearSecreto(data: SecretoDto) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: SecretoEnum.CREAR,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async eliminarSecreto(data: SecretoDto) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: SecretoEnum.ELIMINAR,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async agregarSecreto(data: SecretoDto) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: SecretoEnum.AGREGAR,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async obtenerSecretoCampo(data: SecretoDto) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: SecretoEnum.OBTENER_CAMPO,
      data,
    })) as object
    const campoValor = this.valida(respuesta)
    return campoValor[data.campo!]
  }

  async crearClaveCifrado(data: CrearClaveCifrado) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: CifradoEnum.CREAR_CLAVE_CIFRADO,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async encriptar(data: CifrarData) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: CifradoEnum.ENCRIPTAR,
      data,
    })) as object
    const datos = this.valida(respuesta)
    return datos['ciphertext']
  }

  async desencriptar(data: DescifrarData) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: CifradoEnum.DESENCRIPTAR,
      data,
    })) as object
    const datos = this.valida(respuesta)
    const base64 = datos['plaintext']
    const textoPlano = TextService.base64ToString(base64)
    return JSON.parse(textoPlano).data
  }

  async rotarClaveDatosManual(data: RotarClaveManual) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: CifradoEnum.ROTAR_CLAVE_DATOS_MANUAL,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async reempaquetarDatos(data: ReempaquetarData) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: CifradoEnum.REEMPAQUETAR_DATOS,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async obtenerConfigClaveCifrado(data: Cifrado) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: CifradoEnum.OBTENER_CONFIG_CLAVE_CIFRADO,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async generarClaveDatos(data: GenerarClaveDatos) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: CifradoEnum.GENERAR_CLAVE_DATOS,
      data,
    })) as object
    return this.valida(respuesta)
  }

  async configuracionClave(data: ConfiguracionClave) {
    const respuesta = (await this.brokerService.request(this.config(), {
      cmd: CifradoEnum.CONFIGURACION_CLAVE,
      data,
    })) as object
    return this.valida(respuesta)
  }
}
