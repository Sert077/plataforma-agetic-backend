import {
  TipoArchivoEntidad,
  TipoCredencial,
  TipoPeticionEnum,
} from '@/application/entidad/constants'
import { Credencial } from '@/application/entidad/entity/credencial.entity'
import { Peticion } from '@/application/entidad/entity/peticion.entity'
import { ArchivoService } from '@/application/entidad/service/archivo.service'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { TipoNodo } from '@/application/tramite/service/mapper/data-mapper.factory'
import { BaseService } from '@/common/base'
import { SesionEntidadDto } from '@/common/dto/sesion.dto'
import { TextService } from '@/common/lib/text.service'
import { TransaccionManager } from '@/common/transacciones/transaccion-manager'
import { Transiciones } from '@/common/transitions/constants/constants'
import { AppMineType } from '@/core/external-services/minio-client/files/app-mine-type'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { CrearAsignacionPermisoDto } from '../../dto/asignacion-permiso.dto'
import { CrearConexionDto } from '../../dto/conexion.dto'
import {
  ExportarFlujoDto,
  ImportarFlujoDto,
  ReasignacionGrupoDto,
} from '../../dto/flujo.dto'
import { NodoDto } from '../../dto/nodo.dto'
import {
  ArchivoBase64Dto,
  LogoTranferenciaDto,
  RecursoDto,
  Referencias,
  TransferenciaFlujoDto,
  TransferenciaMetadataDto,
} from '../../dto/tranferencia.dto'
import { AsignacionPermiso } from '../../entity/asignacion-permiso.entity'
import { Conexion } from '../../entity/conexion.entity'
import { Nodo } from '../../entity/nodo.entity'
import { AsignacionPermisoService } from '../asignacion-permiso.service'
import { ConexionService } from '../conexion.service'
import { FlujoService } from '../flujo.service'
import { NodoService } from '../nodo.service'
import { NodoTransferenciaFactory } from './nodo-transferencia.factory'
import { crearArchivoPtc, obtenerFlujo } from './utils/archivo-ptc'
import {
  actualizarReferencias,
  actualizarReferenciasObjeto,
} from './utils/objeto-formulario'
import { TipoVersion } from '../../constant'
import { Flujo } from '../../entity/flujo.entity'
import {
  CrearCredencialDto,
  CrearPeticionDto,
  CrearFormularioDto,
  FormularioCompletoDto,
} from '@/application/entidad/dtos'
import {
  buscarEnJson,
  obtenerCodigosObjetos,
} from '@/application/tramite/util/operaciones-formulario'

const nodosConDependencias: TipoNodo[] = [
  'formulario',
  'iop',
  'iop_cifrado',
  'ppe',
  'certificado',
  'decision',
  'derivador',
]

const filtrarRecursos = (recursos: RecursoDto[], nombreRecurso: string) => {
  return recursos
    .filter((recurso) => recurso.tabla === nombreRecurso)
    .map((recurso) => recurso.datos)
    .filter(
      (recurso, index, self) =>
        index === self.findIndex((r) => r.id === recurso.id) // Remueve duplicados
    )
}

@Injectable()
export class TransferenciaService extends BaseService {
  constructor(
    private readonly flujoService: FlujoService,
    private readonly nodoService: NodoService,
    private readonly transferenciaFactory: NodoTransferenciaFactory,
    private readonly conexionService: ConexionService,
    private readonly peticionService: PeticionService,
    private readonly credencialService: CredencialService,
    private readonly formularioService: FormularioService,
    private readonly asignacionPermisoService: AsignacionPermisoService,
    private readonly grupoService: GrupoService,
    private readonly transaccionManager: TransaccionManager,
    private readonly archivoService: ArchivoService
  ) {
    super()
  }

  async exportar(
    idFlujo: string,
    flujoDto: ExportarFlujoDto,
    idEntidad: string
  ) {
    const flujo = await this.flujoService.buscarPorId(idFlujo, idEntidad)

    const contrasena = TextService.decodeBase64(flujoDto.contrasena)

    const nodos = await this.nodoService.buscarPorIdFlujo(idFlujo)
    const conexiones: Conexion[] = []
    const recursos: RecursoDto[] = []

    for (const nodo of nodos) {
      const conexionesNodo =
        await this.conexionService.obtenerConexionesDeUnNodo(nodo.id)
      conexiones.push(...conexionesNodo)

      for (const asignacionPermiso of nodo.asignacionesPermisos) {
        recursos.push({
          tabla: 'asignaciones-permisos',
          datos: asignacionPermiso,
        })
      }

      const tipoNodo = nodo.tipo as TipoNodo
      const esNodoConDependencias = nodosConDependencias.includes(tipoNodo)

      if (esNodoConDependencias) {
        const nodoTransferencia =
          this.transferenciaFactory.obtenerNodoTransferencia(tipoNodo)

        const recursosNodo = await nodoTransferencia.obtenerRecursos(
          nodo,
          idEntidad
        )
        recursos.push(...recursosNodo)
      }
    }
    const credenciales = filtrarRecursos(recursos, 'credenciales').filter(
      (credencial) =>
        [TipoCredencial.LLAVE, TipoCredencial.TOKEN].includes(credencial.tipo)
    )
    const peticiones = filtrarRecursos(recursos, 'peticiones')
    const formularios = filtrarRecursos(recursos, 'formularios')
    const certificados = filtrarRecursos(recursos, 'certificados')
    const grupos = filtrarRecursos(recursos, 'grupos')
    const imagenes = filtrarRecursos(recursos, 'imagenes')
    const logos = filtrarRecursos(recursos, 'logos')
    const asignacionesPermisos = recursos
      .filter((recurso) => recurso.tabla === 'asignaciones-permisos')
      .map((recurso) => recurso.datos)

    const data: TransferenciaFlujoDto = {
      nodos,
      conexiones,
      recursos: {
        credenciales,
        peticiones,
        formularios,
        certificados,
        grupos,
        asignacionesPermisos,
        imagenes,
        logos,
      },
    }

    const metadata: TransferenciaMetadataDto = {
      nombre: flujo.nombre,
      descripcion: flujo.descripcion,
      recursos: [
        {
          icono: 'solar:clipboard-bold-duotone',
          nombre: 'Formularios',
          cantidad: formularios.length,
        },
        {
          icono: 'solar:diploma-bold-duotone',
          nombre: 'Certificados',
          cantidad: certificados.length,
        },
        {
          icono: 'solar:server-square-cloud-bold-duotone',
          nombre: 'Servicios',
          cantidad: peticiones.length,
        },
        {
          icono: 'solar:key-bold-duotone',
          nombre: 'Credenciales',
          cantidad: credenciales.length,
        },
        {
          icono: 'solar:widget-3-bold-duotone',
          nombre: 'Grupos',
          cantidad: grupos.length,
          datos: grupos.map((grupo) => ({
            id: grupo.id,
            nombre: grupo.nombre,
          })),
        },
        {
          icono: 'solar:gallery-wide-bold-duotone',
          nombre: 'Imagenes',
          cantidad: imagenes.length,
        },
      ],
    }

    const archivoPtc = await crearArchivoPtc(data, metadata, contrasena)

    return {
      originalname: `${flujoDto.nombre}.ptc`,
      base64: archivoPtc.toString('base64'),
      type: 'ptc/flow',
    }
  }

  async importar(
    flujoDto: ImportarFlujoDto,
    file: Express.Multer.File,
    sesion: SesionEntidadDto
  ) {
    return await this.transaccionManager.run(
      async (transaccion: EntityManager) => {
        const { usuarioAuditoria } = sesion

        const contrasena = TextService.decodeBase64(flujoDto.contrasena)

        const referencias: Record<string, string> = {}

        const { flujo, metadata } = await obtenerFlujo(file, contrasena)

        const randomCode = TextService.generateShortRandomText(3)

        const nuevoFlujo = new Flujo()
        nuevoFlujo.nombre = `${metadata.nombre} (IMPORTADO ${randomCode})`
        nuevoFlujo.descripcion = metadata.descripcion
        nuevoFlujo.idTramite = flujoDto.idTramite

        const { id: idFlujo } = await this.flujoService.crear(
          nuevoFlujo,
          sesion,
          transaccion
        )

        const nodos = flujo.nodos
        const conexiones = flujo.conexiones
        const recursos = flujo.recursos

        await this.importarCredenciales(
          recursos.credenciales,
          referencias,
          sesion,
          transaccion
        )

        await this.importarPeticiones(
          recursos.peticiones,
          referencias,
          sesion,
          transaccion
        )

        await this.importarImagenes(
          recursos.imagenes,
          referencias,
          sesion,
          transaccion
        )

        await this.importarLogos(
          recursos.logos,
          referencias,
          sesion,
          transaccion
        )

        await this.importarFormularios(
          [...recursos.formularios, ...recursos.certificados],
          referencias,
          sesion,
          transaccion
        )

        await this.importarNodos(
          idFlujo,
          nodos,
          referencias,
          usuarioAuditoria,
          transaccion
        )

        await this.importarConexiones(
          conexiones,
          referencias,
          usuarioAuditoria,
          transaccion
        )

        await this.importarAsignacionesPermisos(
          recursos.asignacionesPermisos,
          flujoDto.reasignacionesGrupos,
          referencias,
          sesion,
          transaccion
        )

        return { id: idFlujo }
      }
    )
  }

  private async importarCredenciales(
    credenciales: Credencial[],
    referencias: Referencias,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    for (const credencial of credenciales) {
      const credencialEncontrada =
        await this.credencialService.obtenerPorCodigo(
          credencial.codigo,
          sesion.idEntidad,
          transaccion
        )

      if (credencialEncontrada) {
        referencias[credencial.id] = credencialEncontrada.id
        continue
      }

      const nuevaCredencial: CrearCredencialDto = {
        nombre: credencial.nombre,
        descripcion: credencial.descripcion,
        tipo: credencial.tipo as TipoCredencial,
        contrasena: credencial.contrasena,
        credencial: credencial.credencial,
        codigo: credencial.codigo,
      }

      const { id: idCredencial } = await this.credencialService.crear(
        nuevaCredencial,
        sesion,
        transaccion
      )

      await this.credencialService.publicar(
        idCredencial,
        Transiciones.PUBLICAR,
        sesion,
        transaccion
      )

      referencias[credencial.id] = idCredencial
    }
  }

  private async importarPeticiones(
    peticiones: Peticion[],
    referencias: Referencias,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    for (const peticion of peticiones) {
      const peticionEncontrada = await this.peticionService.obtenerPorCodigo(
        peticion.codigo,
        sesion.idEntidad,
        transaccion
      )

      if (peticionEncontrada) {
        referencias[peticion.id] = peticionEncontrada.id
        continue
      }

      const encabezadosActualizados = peticion.encabezados.map((encabezado) => {
        if (encabezado.dinamico) {
          return {
            ...encabezado,
            valor: referencias[encabezado.valor],
          }
        }
        return encabezado
      })

      if (peticion.tipo === TipoPeticionEnum.CIFRADO) {
        const mapearLlaves = (llaves: Record<string, string>) =>
          llaves && {
            ...llaves,
            token: referencias[llaves.token],
            llavePrivadaConsumidor: referencias[llaves.llavePrivadaConsumidor],
            llavePublicaPublicador: referencias[llaves.llavePublicaPublicador],
          }

        const { iop } = peticion.configuracion
        peticion.configuracion.iop = {
          ...iop,
          prod: mapearLlaves(iop.prod),
          test: mapearLlaves(iop.test),
        }
      }

      const nuevaPeticion: CrearPeticionDto = {
        ...peticion,
        urlRecurso: peticion.urlRecurso as string,
        encabezados: encabezadosActualizados,
        configuracion: peticion.configuracion as any,
      }

      const { id: idPeticion } = await this.peticionService.crear(
        nuevaPeticion,
        sesion,
        transaccion
      )

      await this.peticionService.publicar(
        idPeticion,
        Transiciones.PUBLICAR,
        sesion,
        transaccion
      )

      referencias[peticion.id] = idPeticion
    }
  }

  private async importarImagenes(
    imagenes: ArchivoBase64Dto[],
    referencias: Referencias,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    for (const imagen of imagenes) {
      const buffer = Buffer.from(imagen.base64, 'base64')

      const fileDto: BufferedFile = {
        originalname: imagen.originalname,
        encoding: 'UTF-8',
        mimetype: imagen.type as AppMineType,
        buffer: buffer,
        size: buffer.length,
      }

      const { id: idArchivo } = await this.archivoService.guardar(
        sesion.idEntidad,
        TipoArchivoEntidad.FORMULARIO,
        fileDto,
        sesion.usuarioAuditoria,
        false,
        transaccion
      )

      referencias[imagen.id] = idArchivo
    }
  }

  private async importarLogos(
    logos: LogoTranferenciaDto[],
    referencias: Referencias,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    for (const logo of logos) {
      const { id: idLogo } = await this.archivoService.obtenerLogoPorEntidad(
        sesion.idEntidad,
        transaccion
      )

      referencias[logo.id] = idLogo
    }
  }

  private async importarFormularios(
    formularios: FormularioCompletoDto[],
    referencias: Referencias,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    for (const formulario of formularios) {
      const formularioEncontrado =
        await this.formularioService.obtenerPorCodigo(
          formulario.codigo,
          sesion.idEntidad,
          transaccion
        )

      if (formularioEncontrado) {
        referencias[formulario.id] = formularioEncontrado.id
        continue
      }

      const encabezado = formulario.contenedor.encabezado
      const piePagina = formulario.contenedor.piePagina
      const componentes = formulario.contenedor.cuerpo.componentes

      // Para evitar error por cite duplicado
      const cite = await this.generarCite(
        formulario.cite,
        sesion.idEntidad,
        transaccion
      )

      const nuevoFormulario: CrearFormularioDto = {
        ...formulario,
        cite,
        cuerpo: {
          ...formulario.contenedor,
          encabezado: encabezado
            ? actualizarReferenciasObjeto(encabezado, referencias)
            : null,
          cuerpo: {
            ...formulario.contenedor.cuerpo,
            componentes: actualizarReferencias(componentes, referencias),
          },
          piePagina: piePagina
            ? actualizarReferenciasObjeto(piePagina, referencias)
            : null,
        },
      }

      const datosFormulario = nuevoFormulario.cuerpo

      const idsServicios = buscarEnJson(datosFormulario, 'peticion')
      const accionesForm = buscarEnJson(datosFormulario, 'acciones')
      const acciones = accionesForm
        .filter((acciones) => acciones && acciones.length > 0)
        .flat()

      nuevoFormulario.servicios = [...new Set(idsServicios)]
      nuevoFormulario.metadata = {
        nombresObjetos: obtenerCodigosObjetos(datosFormulario),
        acciones,
      }

      const { id: idFormulario } = await this.formularioService.crearFormulario(
        nuevoFormulario,
        sesion,
        transaccion
      )
      await this.formularioService.publicar(
        idFormulario,
        { tipoVersion: TipoVersion.MAYOR },
        sesion,
        transaccion
      )
      referencias[formulario.id] = idFormulario
    }
  }

  private async importarNodos(
    idFlujo: string,
    nodos: Nodo[],
    referencias: Referencias,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    // Ordena para definir compuertas de salida
    const nodosOrdenados = [
      ...nodos.filter((nodo) => nodo.tipo !== 'decision'),
      ...nodos.filter((nodo) => nodo.tipo === 'decision'),
    ]

    for (const nodo of nodosOrdenados) {
      let nuevoNodo: NodoDto = {
        posicion: nodo.posicion,
        nombre: nodo.nombre,
        descripcion: nodo.descripcion,
        tipo: nodo.tipo,
        codigo: nodo.codigo,
        configuracion: nodo.configuracion,
        idRecurso: nodo.idRecurso,
        idFlujo,
        asignacionPermisos: [],
        camino: nodo.camino,
      }

      const tipoNodo = nodo.tipo as TipoNodo

      const esNodoConDependencias = nodosConDependencias.includes(tipoNodo)

      if (esNodoConDependencias) {
        const nodoTransferencia =
          this.transferenciaFactory.obtenerNodoTransferencia(tipoNodo)

        nuevoNodo = nodoTransferencia.actualizarReferencias(
          nuevoNodo,
          referencias
        )
      }

      const { id: idNodo } = await this.nodoService.crearNodo(
        nuevoNodo,
        usuarioAuditoria,
        transaccion
      )

      referencias[nodo.id] = idNodo
    }
  }

  private async importarConexiones(
    conexiones: Conexion[],
    referencias: Referencias,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    for (const conexion of conexiones) {
      const idNodo = referencias[conexion.idNodo]

      const nuevaConexion: CrearConexionDto = {
        idNodo,
        destino: referencias[conexion.destino],
        tipo: conexion.tipo,
        metadata: conexion.metadata,
      }

      await this.conexionService.crearSinValidacion(
        idNodo,
        nuevaConexion,
        usuarioAuditoria,
        transaccion
      )
    }
  }

  private async importarAsignacionesPermisos(
    asignacionesPermisos: AsignacionPermiso[],
    reasignacionesGrupos: ReasignacionGrupoDto[],
    referencias: Referencias,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria } = sesion

    for (const asignacionPermiso of asignacionesPermisos) {
      const reasignacion = reasignacionesGrupos.find(
        (g) => g.idGrupoImportado === asignacionPermiso.idGrupo
      )

      if (!reasignacion) {
        throw new NotFoundException('ID de grupo importado no encontrado')
      }

      await this.grupoService.buscarPorId(reasignacion.idGrupo, transaccion)

      const nuevoAsignacionPermiso: CrearAsignacionPermisoDto = {
        idGrupo: reasignacion.idGrupo,
        idNodo: referencias[asignacionPermiso.idNodo],
        permisos: asignacionPermiso.permisos,
        tipo: asignacionPermiso.tipo,
      }

      await this.asignacionPermisoService.crear(
        nuevoAsignacionPermiso,
        usuarioAuditoria,
        transaccion
      )
    }
  }

  private async generarCite(
    cite: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    let CITE = cite

    const formulacionConMismoCite =
      await this.formularioService.obtenerFormularioPorCite(
        cite,
        idEntidad,
        transaccion
      )

    if (formulacionConMismoCite) {
      const randomCode = TextService.generateShortRandomText(3)
      CITE = `${CITE}-${randomCode}`
    }

    return CITE
  }
}
