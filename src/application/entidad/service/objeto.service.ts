import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { Messages } from '@/common/constants/response-messages'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import {
  CamposEspecialesCertificado,
  CamposEspecialesFormulario,
  TipoCampo,
  TipoComponente,
  TipoFormulario,
} from '../constants'
import { BaseService } from '@/common/base'
import {
  ElementoDto,
  mapForm,
} from '@/application/tramite/util/operaciones-formulario'
import { TextService } from '@/common/lib/text.service'
import { CampoDto, FiltroObjetoDto, ObjetoDtoDB } from '../dtos'
import { ObjetoRespository } from '../repository'

@Injectable()
export class ObjetoService extends BaseService {
  constructor(
    @Inject(ObjetoRespository) private objetoRespository: ObjetoRespository
  ) {
    super()
  }

  async listar(filtroObjetoDto: FiltroObjetoDto, idEntidad: string) {
    const { sesion } = filtroObjetoDto

    const [objetos, total] = await this.objetoRespository.listar(
      filtroObjetoDto,
      idEntidad
    )

    const objetosFiltrados = sesion
      ? objetos
      : objetos.filter((objeto) => !objeto.json?.datosSesion) //Discrimina los objetos con datos de sesión

    return [objetosFiltrados, total] as any
  }

  async buscarPorId(
    idObjeto: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const objeto = await this.objetoRespository.buscarPorIdYEntidad(
      idObjeto,
      idEntidad,
      transaccion
    )
    if (!objeto) {
      throw new NotFoundException(Messages.NOT_FOUND_OBJECT_FORM)
    }
    return objeto
  }

  async crear(
    objetoDto: ObjetoDtoDB,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const newJson = mapForm([objetoDto.json as ElementoDto], (item) => {
      const short = TextService.generateShortRandomText(10)
      try {
        if (item.tipo === 'objeto') {
          return { ...item, id: short, nombre: short }
        } else {
          return { ...item, id: short }
        }
      } catch (error) {
        throw new BadRequestException(
          "No se pudo generar nuevos id's para los objetos."
        )
      }
    })

    if (newJson.length !== 1) {
      throw new BadRequestException('La cantidad de objetos es incorrecta.')
    }

    const campos = objetoDto.json.estructura as CampoDto[]
    const acciones = objetoDto.json.acciones
    objetoDto.idEntidad = sesion.idEntidad
    objetoDto.tipoComponente = objetoDto?.json?.tipo ?? TipoComponente.OBJETO
    objetoDto.grupos = this.obtenerGrupo(campos, acciones)

    const objeto = await this.objetoRespository.crear(
      { ...objetoDto, json: newJson[0] },
      sesion.usuarioAuditoria,
      transaccion
    )
    return objeto
  }

  async actualizar(
    idObjeto: string,
    objetoDto: Partial<ObjetoDtoDB>,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const objeto = await this.buscarPorId(
      idObjeto,
      sesion.idEntidad,
      transaccion
    )
    await this.objetoRespository.actualizar(
      idObjeto,
      objetoDto,
      sesion.usuarioAuditoria,
      transaccion
    )
    return { id: objeto.id }
  }

  private obtenerGrupo(campos: CampoDto[], acciones: any) {
    const grupos: Set<TipoFormulario> = new Set([
      TipoFormulario.CERTIFICADO,
      TipoFormulario.FORMULARIO,
    ])

    campos.map((campo) => {
      if (
        CamposEspecialesFormulario.has(campo.tipo as TipoCampo) ||
        acciones.length
      ) {
        grupos.delete(TipoFormulario.CERTIFICADO)
      }
      if (CamposEspecialesCertificado.has(campo.tipo as TipoCampo)) {
        grupos.delete(TipoFormulario.FORMULARIO)
      }
    })

    return Array.from(grupos)
  }
}
