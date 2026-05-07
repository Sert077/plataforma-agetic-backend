import { forwardRef, Inject, Injectable } from '@nestjs/common'

import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { ParametroService } from '@/application/parametro/service'
import { TramitePasoService } from '@/application/tramite/service/tramite-paso.service'
import { BaseService } from '@/common/base'
import { SELECT_SEPARATOR } from '@/common/utils/mapper'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { EntityManager } from 'typeorm'
import { DataMapperFactory, TipoNodo } from './data-mapper.factory'
import {
  codigoSesion,
  IdsSesionType,
  SesionDataType,
} from './types/entradaNodos'
import { CODIGO_VARIABLES_GLOBALES } from '@/common/constants'
import dayjs from 'dayjs'
import { TramiteCertificacionService } from '../tramite-certificacion.service'
import { NodoTipo } from '@/application/flujo/constant'

const tipoNodosSinSalida = ['certificado', 'mensajeria', 'ppe']

@Injectable()
export class MapperService extends BaseService {
  constructor(
    private readonly dataMapperFactory: DataMapperFactory,
    private readonly tramitePasoService: TramitePasoService,
    private readonly usuarioService: UsuarioService,
    private readonly parametroService: ParametroService,
    @Inject(forwardRef(() => TramiteCertificacionService))
    private readonly tramiteCertificacionService: TramiteCertificacionService
  ) {
    super()
  }

  /**
   * Mapea y obtiene los datos de entrada para el nodo actual.
   *
   * @param idTramiteCertificacion - Identificador del trámite de certificación.
   * @param nodo - Nodo actual para el cual se obtendrán los datos de entrada.
   * @param idsSesion - Ids de usuario con rol solicitante y operador.
   * @param transaccion - (Opcional) Instancia de `EntityManager` para manejar la transacción.
   *
   * @returns Una promesa que resuelve los datos de entrada para un nodo.
   */
  async obtenerDatosEntrada(
    idTramiteCertificacion: string,
    nodo: Nodo,
    idsSesion: IdsSesionType,
    transaccion?: EntityManager
  ) {
    const dataMapper = this.dataMapperFactory.obtenerDataMapper(
      nodo.tipo as TipoNodo
    )

    const codigosOrigenes = dataMapper.obtenerCodigosOrigenes(nodo)

    const datosSesion = await this.obtenerDatosSesion(idsSesion, transaccion)

    const datosGlobales = await this.obtenerDatosGlobales(
      idTramiteCertificacion,
      nodo,
      transaccion
    )

    const datosNodosAnteriores = await this.obtenerDatosNodosAnteriores(
      idTramiteCertificacion,
      codigosOrigenes,
      transaccion
    )

    const datosOrigenes = {
      ...datosSesion,
      ...datosGlobales,
      ...datosNodosAnteriores,
    }

    const datosEntrada = await dataMapper.obtenerDatosEntrada(
      nodo,
      datosOrigenes,
      transaccion
    )

    return datosEntrada
  }

  private async obtenerDatosSesion(
    idsSesion: IdsSesionType,
    transaccion?: EntityManager
  ) {
    const sesiones: SesionDataType[] = [
      { sesionType: 'solicitante', idUsuario: idsSesion.idUsuarioSolicitante },
    ]

    if (idsSesion.idUsuarioOperador) {
      sesiones.push({
        sesionType: 'operador',
        idUsuario: idsSesion.idUsuarioOperador,
      })
    }

    const datosSesion = {}

    for (const sesion of sesiones) {
      const datosSesionUsuario = await this.obtenerDatosSesionDetalle(
        sesion.idUsuario,
        codigoSesion[sesion.sesionType],
        transaccion
      )
      Object.assign(datosSesion, datosSesionUsuario)
    }

    return datosSesion
  }

  private async obtenerDatosSesionDetalle(
    idUsuario: string,
    codigoSesion: string,
    transaccion?: EntityManager
  ) {
    const usuario = await this.usuarioService.obtenerPorId(
      idUsuario,
      transaccion
    )

    const { persona } = usuario

    // Buscar parametrica para tipoDocumento
    const { nombre: nombreDocumento } =
      await this.parametroService.obtenerPorCodigo(
        persona.tipoDocumento,
        transaccion
      )

    const tipoDocumentoOpcion = `${persona.tipoDocumento}${SELECT_SEPARATOR}${nombreDocumento}`

    // Buscar paramétrica para genero
    let generoOpcion = ''
    if (persona.genero) {
      const { nombre: nombreGenero } =
        await this.parametroService.obtenerPorCodigo(
          persona.genero,
          transaccion
        )
      generoOpcion = `${persona.genero}${SELECT_SEPARATOR}${nombreGenero}`
    }

    return {
      [codigoSesion]: {
        ssndtTipoDocumento: tipoDocumentoOpcion,
        ssndtNroDocumento: persona.nroDocumento,
        ssndtNombres: persona.nombres,
        ssndtPrimerApellido: persona.primerApellido,
        ssndtSegundoApellido: persona.segundoApellido,
        ssndtFechaNacimiento: persona.fechaNacimiento,
        ssndtGenero: generoOpcion,
        ssndtTelefono: persona.telefono,
        ssndtCorreo: usuario.correoElectronico,
        ssndtNombreCompleto: `${persona.nombres} ${persona.primerApellido} ${persona.segundoApellido}`,
      },
    }
  }

  private async obtenerDatosGlobales(
    idTramiteCertificacion: string,
    nodo: Nodo,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )
    let tramitePaso
    if (nodo.tipo === NodoTipo.FORM || nodo.tipo === NodoTipo.CERTIFICADO) {
      tramitePaso =
        await this.tramitePasoService.obtenerPasoPorIdCertificacionYIdNodo(
          nodo.id,
          idTramiteCertificacion,
          transaccion
        )
    }
    return {
      [CODIGO_VARIABLES_GLOBALES]: {
        fechaActual: dayjs().format('DD/MM/YYYY'),
        horaActual: dayjs().format('HH:mm'),
        nombreTramite: tramiteCertificacion.tramite.nombre,
        nombreUnidad: tramiteCertificacion.tramite.entidad.nombre,
        codigo: tramitePaso?.cite,
      },
    }
  }

  private async obtenerDatosNodosAnteriores(
    idTramiteCertificacion: string,
    codigosOrigenes: string[],
    transaccion?: EntityManager
  ) {
    const pasosTramite =
      await this.tramitePasoService.listarPorIdTramiteCertificacion(
        idTramiteCertificacion,
        transaccion
      )

    const pasosReferenciados = pasosTramite.filter((paso) =>
      codigosOrigenes.includes(paso.nodo.codigo)
    )

    const pasos = pasosReferenciados.filter(
      (paso) => !tipoNodosSinSalida.includes(paso.nodo.tipo)
    )

    let datosNodosAnteriores = {}

    for (const paso of pasos) {
      const { tipo, codigo } = paso.nodo

      const dataMapper = this.dataMapperFactory.obtenerDataMapper(
        tipo as TipoNodo
      )

      const datosOrigen = await dataMapper.obtenerDatosSalida(
        paso.id,
        transaccion
      )

      datosNodosAnteriores = { ...datosNodosAnteriores, [codigo]: datosOrigen }
    }

    return datosNodosAnteriores
  }

  async obtenerDatosSalida(
    idTramitePaso: string,
    nodo: Nodo,
    transaccion?: EntityManager
  ) {
    const dataMapper = this.dataMapperFactory.obtenerDataMapper(
      nodo.tipo as TipoNodo
    )
    return await dataMapper.obtenerDatosSalida(idTramitePaso, transaccion)
  }

  async obtenerInformacionErrorTramitePaso(
    nodo: Nodo,
    idtramitePaso: string,
    transaccion?: EntityManager
  ) {
    const dataMapper = this.dataMapperFactory.obtenerDataMapper(
      nodo.tipo as TipoNodo
    )
    const response = await dataMapper.obtenerRespuestaError(
      idtramitePaso,
      transaccion
    )

    const tramitePaso = await this.tramitePasoService.obtenerPorId(
      idtramitePaso,
      transaccion
    )
    const estructuraSalida = await dataMapper.obtenerEstructuraSalida(
      tramitePaso,
      nodo,
      transaccion
    )

    const configuracionRecurso = await dataMapper.obtenerConfiguracionRecurso(
      nodo,
      transaccion
    )
    return {
      entrada: response.entrada,
      respuesta: response.salida,
      estructuraSalida,
      configuracion: configuracionRecurso,
    }
  }
}
