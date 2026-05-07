import { BaseService } from '@/common/base'
import { EntityManager } from 'typeorm'
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'

import { FormularioService } from '@/application/entidad/service/formulario.service'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { Messages } from '@/common/constants/response-messages'
import {
  Campos,
  FlujoEstado,
  FlujoTipo,
  NodoTipo,
  ObjetoDatosGlobales,
  ObjetoDatosSolicitante,
  TipoCampo,
  TipoVersion,
} from '../constant'
import { SesionDto, SesionEntidadDto } from '@/common/dto/sesion.dto'
import { ConexionService } from './conexion.service'
import { GrafoService } from './grafo.service'
import { NodoService } from './nodo.service'
import { Nodo } from '../entity/nodo.entity'
import {
  ActualizarEstadoFlujoDto,
  ActualizarFlujoDto,
  CrearFlujoDto,
  GuardarPosicionesFlujo,
  PublicarFlujoDto,
} from '../dto/flujo.dto'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { MaquinaFlujo } from '@/common/transitions/machines/maquina-flujo'
import { TransicionEstadoService } from '@/common/transitions/validar-transicion-estado.service'
import { ClonarNodoDto, PosicionDto } from '../dto/nodo.dto'
import { CrearConexionDto, MetadataDto } from '../dto/conexion.dto'
import { Transiciones } from '@/common/transitions/constants/constants'
import { FiltroFlujoDto } from '@/application/flujo/dto/flujo.dto'
import { Flujo } from '../entity/flujo.entity'
import { CrearAsignacionPermisoDto } from '../dto/asignacion-permiso.dto'
import { TipoFormulario } from '@/application/entidad/constants'
import { ValidacionFlujoService } from '../validation/validacion-flujo.service'
import { obtenerNuevaVersion } from '../util/versionamiento'
import {
  CategoriaPeticion,
  DEFAULT_MAYOR_VERSION,
  DEFAULT_MINOR_VERSION,
  PREFIJO_CAMPO_SESION,
} from '@/common/constants'
import { TextService } from '@/common/lib/text.service'
import { ConfiguracionTareaDto } from '../dto/nodo-tarea.dto'
import { obtenerCamposNodoTarea } from '../util/nodo-tarea.helper'
import { AsignacionPermisoRepository, FlujoRepository } from '../repository'
import { obtenerTipoCampo } from '../util/campo'
import { TipoNodo } from '@/application/tramite/service/mapper/data-mapper.factory'

@Injectable()
export class FlujoService extends BaseService {
  constructor(
    @Inject() private readonly flujoRepositorio: FlujoRepository,
    @Inject() private readonly tramiteRepositorio: TramiteRepository,
    private readonly conexionService: ConexionService,
    private readonly grafoService: GrafoService,
    private readonly formularioService: FormularioService,
    private readonly nodoService: NodoService,
    private readonly validacionFlujoService: ValidacionFlujoService,
    private readonly PeticionService: PeticionService,
    private readonly asignacionPermisoRepository: AsignacionPermisoRepository
  ) {
    super()
  }

  async listar(
    filtroFlujoDto: FiltroFlujoDto,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await this.flujoRepositorio.listar(
      filtroFlujoDto,
      idEntidad,
      transaccion
    )
  }

  @TransaccionOpcional(FlujoRepository)
  async crear(
    crearFlujoDto: CrearFlujoDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const existeTramite = await this.tramiteRepositorio.buscarPorIdYEntidad(
      crearFlujoDto.idTramite,
      sesion.idEntidad,
      transaccion
    )

    if (!existeTramite)
      throw new NotFoundException(Messages.NOT_FOUND_PROCEDURE)

    const flujoRepetido = await this.flujoRepositorio.buscarPorNombre(
      crearFlujoDto.nombre,
      transaccion
    )

    if (flujoRepetido) throw new ConflictException(Messages.REPEATED_FLOW)

    const nuevoFlujo = new Flujo()
    nuevoFlujo.nombre = crearFlujoDto.nombre
    nuevoFlujo.descripcion = crearFlujoDto.descripcion
    nuevoFlujo.idTramite = crearFlujoDto.idTramite
    nuevoFlujo.rectificacion = crearFlujoDto.rectificacion

    const flujo = await this.flujoRepositorio.crear(
      nuevoFlujo,
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: flujo.id }
  }

  @TransaccionOpcional(FlujoRepository)
  async clonarFlujo(
    idFlujo: string,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const flujo = await this.buscarPorId(idFlujo, sesion.idEntidad, transaccion)

    const maquinaFormulario = new MaquinaFlujo(flujo.estado)
    TransicionEstadoService.validarTransicion(
      maquinaFormulario,
      Transiciones.CLONAR
    )

    const randomCode = TextService.generateShortRandomText(3)

    const flujoDto: CrearFlujoDto = {
      nombre: `${flujo.nombre}  (COPIA ${randomCode})`,
      descripcion: flujo.descripcion,
      idTramite: flujo.idTramite,
      rectificacion: flujo.rectificacion,
    }

    const { id: idNuevoFlujo } = await this.crear(flujoDto, sesion, transaccion)

    await this.clonarRecursos(
      idFlujo,
      idNuevoFlujo,
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: idNuevoFlujo }
  }

  private async clonarRecursos(
    idFlujoOrigen: string,
    idFlujoDestino: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodos = await this.nodoService.buscarPorIdFlujo(
      idFlujoOrigen,
      transaccion
    )

    const conexiones = await this.conexionService.obtenerConexionesPorIds(
      nodos.map((nodo) => nodo.id),
      transaccion
    )

    const dic: { [key: string]: string } = {}

    // Ordena para definir compuertas de salida
    const nodosOrdenados = [
      ...nodos.filter((nodo) => nodo.tipo !== 'decision'),
      ...nodos.filter((nodo) => nodo.tipo === 'decision'),
    ]

    for (const nodo of nodosOrdenados) {
      const nuevoNodo: ClonarNodoDto = {
        nombre: nodo.nombre,
        descripcion: nodo.descripcion,
        tipo: nodo.tipo,
        posicion: nodo.posicion as PosicionDto,
        configuracion: nodo.configuracion,
        idRecurso: nodo.idRecurso,
        codigo: nodo.codigo,
        camino: nodo.camino,
      }

      if (nodo.tipo === NodoTipo.DECISION) {
        const compuertasActualizadas =
          nodo.configuracion?.compuertas?.map((compuerta) => ({
            idNodo: dic[compuerta.idNodo],
            expresion: compuerta.expresion,
          })) || []

        nuevoNodo.configuracion = {
          ...nodo.configuracion,
          compuertas: compuertasActualizadas,
        }
      }

      const nodoCreado = await this.nodoService.clonar(
        idFlujoDestino,
        nuevoNodo,
        usuarioAuditoria,
        transaccion
      )

      dic[nodo.id] = nodoCreado.id

      if (nodo.tipo === NodoTipo.FORM) {
        const asignacionPermiso =
          await this.asignacionPermisoRepository.obtenerPorIdNodo(
            nodo.id,
            transaccion
          )
        if (asignacionPermiso) {
          await this.asignacionPermisoRepository.crear(
            {
              permisos: asignacionPermiso.permisos,
              idGrupo: asignacionPermiso.idGrupo,
              tipo: asignacionPermiso.tipo,
              idNodo: nodoCreado.id,
            } satisfies CrearAsignacionPermisoDto,
            usuarioAuditoria,
            transaccion
          )
        }
      }
    }

    await Promise.all(
      conexiones.map(async (conexion) => {
        await this.conexionService.clonar(
          dic[conexion.idNodo],
          {
            destino: dic[conexion.destino],
            tipo: conexion.tipo,
            metadata: conexion.metadata as MetadataDto,
          } satisfies CrearConexionDto,
          usuarioAuditoria,
          transaccion
        )
      })
    )
  }

  async obtenerUltimaVersion(
    idTramite: string,
    idFlujo: string,
    sesion: SesionDto,
    transaccion?: EntityManager
  ) {
    const flujo = await this.flujoRepositorio.buscarPorId(
      idFlujo,
      sesion.idEntidad!,
      transaccion
    )

    if (!flujo) throw new NotFoundException(Messages.NOT_FOUND_FLOW)

    const flujoVersion = await this.flujoRepositorio.obtenerUltimaVersion(
      idTramite,
      flujo.rectificacion,
      transaccion
    )

    if (!flujoVersion) {
      return {
        ultimaVersion: null,
        siguienteVersion: {
          mayor: '1.0',
          menor: '1.0',
        },
      }
    }

    const [m, n] = obtenerNuevaVersion(
      flujoVersion.versionEntera,
      flujoVersion.versionDecimal,
      TipoVersion.MAYOR
    )
    const [x, y] = obtenerNuevaVersion(
      flujoVersion.versionEntera,
      flujoVersion.versionDecimal,
      TipoVersion.MENOR
    )

    return {
      ultimaVersion: flujoVersion,
      siguienteVersion: {
        mayor: `${m}.${n}`,
        menor: `${x}.${y}`,
      },
    }
  }

  async buscarPorId(
    idFlujo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const flujo = await this.flujoRepositorio.buscarPorId(
      idFlujo,
      idEntidad,
      transaccion
    )
    if (!flujo) {
      throw new NotFoundException(Messages.NOT_FOUND_FLOW)
    }
    return flujo
  }

  async buscarPorIdTramite(
    idTramite: string,
    rectificacion: boolean,
    transaccion?: EntityManager
  ) {
    const flujo = await this.flujoRepositorio.buscarPorIdTramite(
      idTramite,
      rectificacion,
      transaccion
    )
    if (!flujo) throw new NotFoundException(Messages.NOT_FOUND_FLOW)

    return flujo
  }

  async actualizar(
    idFlujo: string,
    flujoDto: ActualizarFlujoDto,
    sesion: SesionEntidadDto
  ) {
    const op = async (transaccion: EntityManager) => {
      await this.buscarPorId(idFlujo, sesion.idEntidad, transaccion)
      return await this.flujoRepositorio.actualizar(
        idFlujo,
        flujoDto,
        sesion.usuarioAuditoria,
        transaccion
      )
    }
    return await this.flujoRepositorio.runTransaction(op)
  }

  @TransaccionOpcional(FlujoRepository)
  async actualizarEstado(
    idFlujo: string,
    sesion: SesionEntidadDto,
    transicion: string,
    transaccion?: EntityManager
  ) {
    const flujo = await this.buscarPorId(idFlujo, sesion.idEntidad, transaccion)

    const maquinaFlujo = new MaquinaFlujo(flujo.estado)
    const transicionEstado = TransicionEstadoService.validarTransicion(
      maquinaFlujo,
      transicion
    )

    await this.flujoRepositorio.actualizar(
      idFlujo,
      { estado: transicionEstado } satisfies ActualizarEstadoFlujoDto,
      sesion.usuarioAuditoria,
      transaccion
    )

    return { id: idFlujo, estado: transicion }
  }

  async guardarFlujo(
    idFlujo: string,
    guardarFlujo: GuardarPosicionesFlujo,
    sesion: SesionEntidadDto
  ) {
    const op = async (transaccion: EntityManager) => {
      await this.buscarPorId(idFlujo, sesion.idEntidad, transaccion)
      const { nodos, conexiones } = guardarFlujo
      const resultadoNodos = nodos.map(async (nodo) => {
        if (nodo.id) {
          await this.nodoService.buscarPorId(nodo.id, transaccion)
          await this.nodoService.actualizarPosicion(
            nodo.id,
            nodo,
            sesion.usuarioAuditoria,
            transaccion
          )
        }
      })
      await Promise.all(resultadoNodos)
      const resultadoConexiones = conexiones.map(async (conexion) => {
        if (conexion.id && conexion.idNodo) {
          await this.conexionService.buscarPorId(conexion.id, transaccion)
          await this.conexionService.actualizar(
            conexion.idNodo,
            conexion,
            sesion.usuarioAuditoria,
            transaccion
          )
        }
      })
      await Promise.all(resultadoConexiones)
      await this.flujoRepositorio.actualizarParaAuditar(
        idFlujo,
        sesion.usuarioAuditoria,
        transaccion
      )
    }
    return await this.flujoRepositorio.runTransaction(op)
  }

  obtenerCampo(
    formulario,
    tiposExcluidos: string[],
    incluirCamposSesion: boolean = false,
    tipoNodoDestino?: TipoNodo
  ) {
    const campos: any[] = []
    for (const componente of formulario?.componentes ?? []) {
      // Carga Secciones, Objetos y Tablas
      const multiple = componente.multiple
      if (multiple || tiposExcluidos?.includes(componente.tipo)) continue
      const campo = {
        titulo: componente.titulo,
        nombre: componente.nombre,
        icono: componente.icono,
        requerido: componente.requerido ?? true,
        tipoPrimitivo: componente.tipo,
        tipo: TipoCampo[componente.tipo],
        campos: [] as any[],
      }
      if (componente.estructura) {
        campo.campos = this.obtenerCampo(
          componente,
          tiposExcluidos,
          incluirCamposSesion,
          tipoNodoDestino
        )
      }
      if (componente.componentes) {
        if (componente.tipo === TipoCampo.seccion) {
          for (const componenteHijo of componente.componentes ?? []) {
            // Carga Objetos de una Secciones
            if (tiposExcluidos?.includes(componenteHijo.tipo)) continue
            campos.push({
              titulo: componenteHijo.titulo,
              nombre: componenteHijo.nombre,
              icono: componenteHijo.icono,
              requerido: componenteHijo.requerido ?? true,
              tipoPrimitivo: componenteHijo.tipo,
              tipo: multiple ? TipoCampo.tabla : TipoCampo[componenteHijo.tipo],
              campos: this.obtenerCampo(
                componenteHijo,
                tiposExcluidos,
                incluirCamposSesion,
                tipoNodoDestino
              ),
            })
          }
        } else
          campo.campos = this.obtenerCampo(
            componente,
            tiposExcluidos,
            incluirCamposSesion,
            tipoNodoDestino
          )
      }
      if (componente.tipo !== TipoCampo.seccion) campos.push(campo)
    }
    // Carga los campos de un objeto
    for (const estructura of formulario.estructura ?? []) {
      const esCampoSesion = estructura.nombre.startsWith(PREFIJO_CAMPO_SESION)

      if (esCampoSesion && !incluirCamposSesion) continue
      if (tiposExcluidos?.includes(estructura.tipo)) continue

      campos.push({
        titulo: estructura.titulo,
        nombre: estructura.nombre,
        icono: estructura.icono,
        requerido: estructura.requerido ?? true,
        tipoPrimitivo: estructura.tipo,
        tipo: obtenerTipoCampo(estructura, tipoNodoDestino),
        campos: [],
      })
    }
    for (const condicion of formulario.condicion ?? []) {
      // Carga Secciones, Objetos y Tablas
      if (tiposExcluidos?.includes(condicion.objeto.tipo)) continue
      const campo = {
        titulo: condicion.objeto?.titulo,
        nombre: condicion.objeto?.nombre,
        icono: condicion.objeto?.icono,
        requerido: condicion.objeto?.requerido ?? true,
        tipoPrimitivo: condicion.objeto?.tipo,
        tipo: TipoCampo[condicion.objeto?.tipo],
        campos: [] as any[],
      }
      if (condicion.objeto?.estructura) {
        campo.campos = this.obtenerCampo(
          { estructura: condicion.objeto?.estructura },
          tiposExcluidos
        )
      }
      campos.push(campo)
    }
    return campos
  }

  async obtenerCamposFlujo(
    idEntidad: string,
    idNodo: string,
    transaccion?: EntityManager
  ) {
    const nodoActual = await this.nodoService.buscarPorId(idNodo, transaccion)

    const nodos = await this.grafoService.obtenerNodosAnteriores(
      idNodo,
      idEntidad,
      transaccion,
      [
        NodoTipo.PPE,
        NodoTipo.CERTIFICADO,
        NodoTipo.MENSAJERIA,
        NodoTipo.DECISION,
      ]
    )
    const CamposExcluyentes = [
      Campos.ARCHIVO,
      Campos.ENLACE,
      Campos.INFORMACION,
      Campos.IMAGEN,
    ]
    const campos: any[] = []
    for (const nodo of nodos) {
      if (nodo.tipo === NodoTipo.FORM && nodo.idRecurso) {
        const formulario = await this.formularioService.obtenerPorId(
          idEntidad,
          nodo.idRecurso,
          transaccion
        )
        if (formulario) {
          const campo = {
            icono: 'solar:clipboard-bold-duotone',
            titulo: formulario.nombre,
            nombre: nodo.codigo,
            tipo: 'object',
            requerido: true,
            campos: this.obtenerCampo(
              formulario.contenedor.cuerpo,
              CamposExcluyentes,
              true,
              nodoActual.tipo as TipoNodo
            ),
          }
          campos.push(campo)
        }
      }
      if (nodo.tipo === NodoTipo.IOP && nodo.idRecurso) {
        const peticion = await this.PeticionService.obtenerPorId(
          nodo.idRecurso,
          transaccion
        )
        const esAsincrono =
          peticion.categoria === CategoriaPeticion.NOTIFICACION
        if (peticion) {
          const campo = {
            icono: 'solar:server-square-cloud-bold-duotone',
            titulo: peticion.titulo,
            nombre: nodo.codigo,
            tipo: 'object',
            requerido: true,
            campos: esAsincrono
              ? peticion?.configuracion?.notificacion?.body ?? []
              : peticion.respuesta,
          }
          campos.push(campo)
        }
      }
      if (nodo.tipo === NodoTipo.IOP_CIFRADO && nodo.idRecurso) {
        const peticion = await this.PeticionService.obtenerPorId(
          nodo.idRecurso,
          transaccion
        )

        if (peticion) {
          const campo = {
            icono: 'solar:server-square-cloud-bold-duotone',
            titulo: peticion.titulo,
            nombre: nodo.codigo,
            tipo: 'object',
            requerido: true,
            campos: peticion.respuesta,
          }
          campos.push(campo)
        }
      }
      if (nodo.tipo === NodoTipo.CERTIFICADO && nodo.idRecurso) {
        const certificado = await this.formularioService.obtenerPorId(
          idEntidad,
          nodo.idRecurso,
          transaccion
        )
        if (certificado) {
          const camposCertificado = this.obtenerCamposCertificado(
            certificado,
            CamposExcluyentes
          )
          const campo = {
            icono: 'solar:diploma-bold-duotone',
            titulo: certificado.nombre,
            nombre: nodo.codigo,
            tipo: 'object',
            requerido: true,
            campos: this.limpiarEstructura(camposCertificado),
          }
          campos.push(campo)
        }
      }
      if (nodo.tipo === NodoTipo.TAREA) {
        const configuracion = nodo.configuracion as ConfiguracionTareaDto

        if (configuracion) {
          const campo = {
            icono: 'solar:filter-bold-duotone',
            titulo: nodo.nombre,
            nombre: nodo.codigo,
            tipo: 'object',
            requerido: true,
            campos: obtenerCamposNodoTarea(configuracion),
          }
          campos.push(campo)
        }
      }
    }

    const objetosDatosGlobales = {
      ...ObjetoDatosGlobales,
      campos: [...ObjetoDatosGlobales.campos],
    }

    // Añadimos el código de certificado
    if (nodoActual.tipo === NodoTipo.CERTIFICADO) {
      objetosDatosGlobales.campos.push({
        titulo: 'Código de certificado',
        nombre: 'codigo',
        tipo: 'string',
        requerido: true,
        campos: [],
      })
    }
    campos.push(ObjetoDatosSolicitante)
    campos.push(objetosDatosGlobales)

    return this.limpiarEstructura(campos)
  }

  obtenerCamposFormulario(formulario) {
    return {
      titlulo: formulario.nombre,
      nombre: formulario.codigo,
      tipo: 'object',
      requerido: true,
      campos: this.limpiarEstructura(
        this.obtenerCampo(formulario.cuerpo, [], true, 'iop')
      ),
    }
  }

  async obtenerCamposFormularioPorId(idEntidad: string, idFormulario: string) {
    const formulario = await this.formularioService.obtenerPorId(
      idEntidad,
      idFormulario
    )
    const CamposExcluyentes = [
      Campos.ARCHIVO,
      Campos.SELECCION,
      Campos.TITULO,
      Campos.ENLACE,
      Campos.INFORMACION,
      Campos.IMAGEN,
    ]

    const { cuerpo } = formulario.contenedor
    const campos: any[] = []
    if (formulario.tipo === TipoFormulario.CERTIFICADO) {
      const camposC = await this.obtenerCamposCertificado(
        formulario,
        CamposExcluyentes
      )
      campos.push(...camposC)
    } else {
      const camposC = await this.obtenerCampo(cuerpo, CamposExcluyentes)
      campos.push(...camposC)
    }
    return {
      icono: 'solar:clipboard-bold-duotone',
      titulo: formulario.nombre,
      nombre: formulario.codigo,
      tipo: 'object',
      requerido: true,
      campos: this.limpiarEstructura(campos),
    }
  }

  @TransaccionOpcional(FlujoRepository)
  async obtenerNodosAnteriores(
    idNodo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const nodos = await this.grafoService.obtenerNodosAnteriores(
      idNodo,
      idEntidad,
      transaccion,
      [NodoTipo.PPE, NodoTipo.DECISION, NodoTipo.IOP]
    )
    const respuesta: any = []
    for (const nodo of nodos) {
      let recurso
      try {
        recurso = await this.nodoService.obtenerRecurso(
          nodo as Nodo,
          idEntidad,
          transaccion
        )
      } catch (error) {
        this.logger.warn('El nodo no tiene un recurso configurado')
      }
      respuesta.push({
        id: nodo.id,
        nombre: nodo.nombre,
        recurso: recurso
          ? {
              id: recurso?.id,
              nombre: recurso?.nombre,
            }
          : null,
      })
    }

    return respuesta
  }

  @TransaccionOpcional(FlujoRepository)
  async obtenerSiguientesNodos(
    idNodo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const nodos = await this.grafoService.obtenerSiguientesNodos(
      idNodo,
      idEntidad,
      transaccion
    )
    const respuesta: any = []
    for (const nodo of nodos) {
      let recurso
      try {
        recurso = await this.nodoService.obtenerRecurso(
          nodo as Nodo,
          idEntidad,
          transaccion
        )
      } catch (error) {
        this.logger.warn('El nodo no tiene un recurso configurado')
      }
      respuesta.push({
        id: nodo.id,
        nombre: nodo.nombre,
        tipo: nodo.tipo,
        recurso: recurso
          ? {
              id: recurso?.id,
              nombre: recurso?.nombre ?? recurso?.titulo,
            }
          : null,
      })
    }
    return respuesta
  }

  @TransaccionOpcional(FlujoRepository)
  async conexionValido(idNodo: string, transaccion?: EntityManager) {
    const nodo = await this.nodoService.buscarPorId(idNodo, transaccion)
    const grafo = await this.grafoService.armarGrafoFlujo(
      nodo.idFlujo,
      transaccion
    )
    const respuesta = grafo.esConexionValido(nodo.id)
    return respuesta
  }

  async obtenerCampos(
    idFlujo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const flujo = await this.flujoRepositorio.buscarPorId(
      idFlujo,
      idEntidad,
      transaccion
    )
    if (!flujo) {
      throw new NotFoundException(Messages.NOT_FOUND_FLOW)
    }
    return flujo
  }

  @TransaccionOpcional(FlujoRepository)
  async obtenerVersionesFlujo(
    idFlujo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const flujo = await this.buscarPorId(idFlujo, idEntidad, transaccion)
    return await this.flujoRepositorio.obtenerVersionesFlujo(
      flujo.idTramite,
      transaccion
    )
  }

  @TransaccionOpcional(FlujoRepository)
  async publicar(
    idFlujo: string,
    flujoDto: PublicarFlujoDto,
    session: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const flujo = await this.buscarPorId(
      idFlujo,
      session.idEntidad,
      transaccion
    )
    const esRectificacion = flujo.rectificacion

    const maquinaFlujo = new MaquinaFlujo(flujo.estado)
    const transicionEstado = TransicionEstadoService.validarTransicion(
      maquinaFlujo,
      Transiciones.PUBLICAR
    )

    const flujosPublicados =
      await this.flujoRepositorio.obtenerFlujosPublicadosPorIdTramite(
        flujo.idTramite,
        esRectificacion, // buscar de tipo rectificación o normal
        transaccion
      )

    for (const flujoPublicado of flujosPublicados) {
      await this.flujoRepositorio.actualizar(
        flujoPublicado.id,
        { estado: FlujoEstado.DESPUBLICADO },
        session.usuarioAuditoria,
        transaccion
      )
    }

    const existeOperadores =
      await this.flujoRepositorio.existeOperadores(idFlujo)

    const tieneVersion =
      flujo.versionEntera !== null && flujo.versionDecimal !== null

    if (tieneVersion) {
      await this.flujoRepositorio.actualizar(
        idFlujo,
        {
          estado: transicionEstado,
          tipo: existeOperadores ? FlujoTipo.ASISTIDO : FlujoTipo.DIGITAL,
        },
        session.usuarioAuditoria,
        transaccion
      )
      return { publicado: true }
    }

    const errores = await this.validar(idFlujo)

    if (errores.length > 0) {
      return {
        publicado: false,
        datos: errores,
      }
    }

    const { ultimaVersion } = await this.obtenerUltimaVersion(
      flujo.idTramite,
      idFlujo,
      session,
      transaccion
    )

    const [MAYOR, MENOR] = ultimaVersion
      ? obtenerNuevaVersion(
          ultimaVersion.versionEntera,
          ultimaVersion.versionDecimal,
          flujoDto.tipoVersion
        )
      : [DEFAULT_MAYOR_VERSION, DEFAULT_MINOR_VERSION]

    await this.flujoRepositorio.actualizar(
      idFlujo,
      {
        estado: transicionEstado,
        versionEntera: MAYOR,
        versionDecimal: MENOR,
        tipo: existeOperadores ? FlujoTipo.ASISTIDO : FlujoTipo.DIGITAL,
      },
      session.usuarioAuditoria,
      transaccion
    )

    return {
      publicado: true,
      datos: { id: idFlujo, estado: transicionEstado },
    }
  }

  async validar(idFlujo: string) {
    return await this.validacionFlujoService.validarFlujo(idFlujo)
  }

  limpiarEstructura(obj: any): any {
    if (Array.isArray(obj)) {
      return obj
        .map((item) => this.limpiarEstructura(item))
        .filter(
          (item) =>
            !(
              item?.tipo === TipoCampo.objeto &&
              Array.isArray(item.campos) &&
              item.campos.length === 0
            )
        )
    } else if (typeof obj === TipoCampo.objeto && obj !== null) {
      const nuevoObj = { ...obj }
      if (Array.isArray(nuevoObj.campos)) {
        nuevoObj.campos = this.limpiarEstructura(nuevoObj.campos)
      }
      return nuevoObj
    }
    return obj
  }

  obtenerCamposEncabezadoPiePagina(objeto: any, tiposExcluidos: string[]) {
    const campo = {
      titulo: objeto.titulo,
      nombre: objeto.nombre,
      icono: objeto.icono,
      requerido: objeto.requerido ?? true,
      tipo: TipoCampo[objeto.tipo],
      campos: this.obtenerCampo(objeto, tiposExcluidos),
    }

    return campo
  }

  obtenerCamposCertificado(formulario: any, CamposExcluyentes: string[]) {
    const { encabezado, cuerpo, piePagina } = formulario.contenedor
    const campos: any[] = []
    if (encabezado) {
      const camposE = this.obtenerCamposEncabezadoPiePagina(
        encabezado,
        CamposExcluyentes
      )
      campos.push(camposE)
    }
    if (piePagina) {
      const camposP = this.obtenerCamposEncabezadoPiePagina(
        piePagina,
        CamposExcluyentes
      )
      campos.push(camposP)
    }
    const camposC = this.obtenerCampo(cuerpo, CamposExcluyentes)
    campos.push(...camposC)

    return campos
  }

  async listarFlujos(idTramite: string, transaccion?: EntityManager) {
    return await this.flujoRepositorio.listadoFlujo(idTramite, transaccion)
  }
}
