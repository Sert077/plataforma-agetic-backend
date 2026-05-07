import { FormularioService } from '@/application/entidad/service/formulario.service'
import { Visitor } from '../interface/visitor.interface'
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { ErroresFlujo } from '../util/errores-flujo'
import { NodoGrafo } from '../util/nodo-grafo'
import { Messages } from '@/common/constants/response-messages'
import { plainToInstance } from 'class-transformer'
import { EsquemaValidacion, TipoFirma } from '../../constant'
import { validate } from 'class-validator'
import { ConfiguracionFormularioDto } from '../../dto/nodo-formulario.dto'
import { ValidarEntradaDatosFormulario } from '../validator/formulario.validator'
import { AsignacionPermisoService } from '../../service/asignacion-permiso.service'
import { EntityManager } from 'typeorm'
import {
  ValidarDatosQR,
  ValidarEntradaDatosCertificado,
} from '../validator/certificado.validator'
import { ConfiguracionCertificadoDto } from '../../dto/nodo-certificado.dto'
import { ConfiguracionCondicionDto } from '../../dto/nodo-condicion.dto'
import {
  ValidarCompuertaDecision,
  ValidarEntradaDatosDecision,
} from '../validator/desicion.validator'
import { ConfiguracionMensajeriaDto } from '../../dto/nodo-mensajeria.dto'
import {
  ValidarEntradaDatosMensajeria,
  ValidarMensajeMensajeria,
} from '../validator/mensajeria.validator'
import { ValidarProductosPpe } from '../validator/pago.validator'
import { ConfiguracionPpeDto } from '../../dto/nodo-ppe.dto'
import { ConfiguracionIopDto } from '../../dto/nodo-iop.dto'
import { ValidarEntradaDatosIop } from '../validator/iop.validator'
import {
  ConfiguracionTareaDto,
  ValidarLista,
  ValidarSalidaDatos,
  ValidarTratamiento,
} from '../../dto/nodo-tarea.dto'
import { ValidarEntradaDatosTarea } from '../validator/tarea.validator'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import { Formulario } from '@/application/entidad/entity/formulario.entity'
import { AccionesFormDto } from '@/application/entidad/dtos'
import { ConfiguracionDerivadorDto } from '../../dto/nodo-derivador.dto'
import {
  ValidarEntradaDatosDerivador,
  ValidarRutasDerivador,
} from '../validator/derivador.validator'
import { EntidadRepository } from '@/application/entidad/repository'
import { GrupoService } from '@/core/usuario/service/grupo.service'

@Injectable()
export class ConfiguracionVisitor implements Visitor {
  constructor(
    private readonly formularioService: FormularioService,
    private readonly asignacionPermisoService: AsignacionPermisoService,
    private readonly credencialService: CredencialService,
    private readonly peticionService: PeticionService,
    private readonly entidadRepository: EntidadRepository,
    private readonly grupoService: GrupoService
  ) {}

  async validarTarea(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    const nodo = nodoGrafo.obtenerNodo()
    const configuracion = (nodo.configuracion as ConfiguracionTareaDto) || {}

    const objects: EsquemaValidacion[] = []

    if (configuracion.salidasDatos?.length ?? 0 > 0) {
      objects.push({
        object: plainToInstance(ValidarSalidaDatos, {
          salidasDatos: configuracion.salidasDatos,
        }),
        message: Messages.EXCEPTION_NODO_SALIDA_OUTPUT,
      })
    }

    if (configuracion.tratamiento?.length ?? 0 > 0) {
      objects.push({
        object: plainToInstance(ValidarTratamiento, {
          tratamiento: configuracion.tratamiento,
        }),
        message: Messages.EXCEPTION_NODO_TRATAMIENTO_OUTPUT,
      })
    }

    if (configuracion.lista?.length ?? 0 > 0) {
      objects.push({
        object: plainToInstance(ValidarLista, {
          lista: configuracion.lista,
        }),
        message: Messages.EXCEPTION_NODO_LISTA_OUTPUT,
      })
    }

    if (objects.length === 0) {
      erroresFlujo.agregarErrorValidacion(nodo, Messages.EXCEPTION_NODO_SALIDAS)
    }

    objects.push({
      object: plainToInstance(ValidarEntradaDatosTarea, {
        mapeoConfig: configuracion.mapeoConfig,
      }),
      message: Messages.EXCEPTION_NODO_DATA_ENTRY,
    })

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }
  }

  async validarDerivador(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const nodo = nodoGrafo.obtenerNodo()

    const configuracion =
      (nodo.configuracion as ConfiguracionDerivadorDto) || {}

    const objects: EsquemaValidacion[] = [
      {
        object: plainToInstance(ValidarEntradaDatosDerivador, {
          mapeoConfig: configuracion.mapeoConfig,
        }),
        message: Messages.EXCEPTION_NODO_DATA_ENTRY,
      },
      {
        object: plainToInstance(ValidarRutasDerivador, {
          rutas: configuracion.rutas,
        }),
        message: Messages.EXCEPTION_NODO_DERIVADOR_RUTAS,
      },
    ]

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }

    try {
      if ((configuracion.rutas?.length ?? 0) === 0) {
        throw new BadRequestException(
          Messages.EXCEPTION_NODO_DERIVADOR_RUTAS_VACIA
        )
      }

      // Valida la existencia de las agencias o unidades
      const ids = configuracion.rutas.reduce((acc, ruta) => {
        return [...acc, ...ruta.idAgencias]
      }, [])
      const idsUnicos = Array.from(new Set(ids))
      const entidades = await this.entidadRepository.obtenerEntidadesPorIds(
        idsUnicos,
        transaccion
      )
      if (idsUnicos.length !== entidades.length) {
        throw new NotFoundException(Messages.EXCEPTION_NODO_DERIVADOR_ENTIDAD)
      }
    } catch (error) {
      erroresFlujo.agregarErrorValidacion(nodo, error.message)
    }
  }

  validarInicio() {}
  validarFin() {}

  async validarFormulario(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const nodo = nodoGrafo.obtenerNodo()

    const configuracion =
      (nodo.configuracion as ConfiguracionFormularioDto) || {}

    const objects: EsquemaValidacion[] = [
      {
        object: plainToInstance(ValidarEntradaDatosFormulario, {
          mapeoConfig: configuracion.mapeoConfig,
        }),
        message: Messages.EXCEPTION_NODO_DATA_ENTRY,
      },
      {
        object: plainToInstance(ValidarEntradaDatosFormulario, {
          mapeoListasConfig: configuracion.mapeoListasConfig,
        }),
        message: Messages.EXCEPTION_NODO_DATA_ENTRY_LIST,
      },
    ]

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }

    try {
      if ((configuracion?.mapeoListasConfig?.length ?? 0) > 0) {
        for (const mapeoListaConfig of configuracion.mapeoListasConfig) {
          if ((mapeoListaConfig.mapeoConfig?.length ?? 0) === 0) {
            throw new BadRequestException(
              Messages.EXCEPTION_NODO_DATA_ENTRY_LIST_ITEM
            )
          }
        }
      }

      if (!nodo.idRecurso) {
        throw new NotFoundException(Messages.EXCEPTION_NODO_FORM_FORMULARIO)
      }

      const formulario = nodoGrafo.obtenerRecurso() as Formulario

      const acciones = formulario.servicios

      for (const accion of acciones) {
        const peticion = await this.peticionService.obtenerPorId(
          accion,
          transaccion
        )
        for (const encabezado of peticion.encabezados) {
          if (encabezado.dinamico) {
            const credencial =
              await this.credencialService.obtenerCredencialDecifradaPorId(
                encabezado.valor,
                transaccion
              )

            if (!credencial.credencial || credencial.credencial === '') {
              throw new NotFoundException(
                `El token de la credencial "${credencial.nombre}" es inválido, se requiere actualizar este valor.`
              )
            }
          }
        }
      }

      const asignacionPermisos =
        await this.asignacionPermisoService.obtenerPermisosGruposPorIdNodo(
          nodo.id,
          transaccion
        )

      if (asignacionPermisos.grupo.esSolicitante) {
        if (
          asignacionPermisos.permisos.observar ||
          asignacionPermisos.permisos.rechazar
        ) {
          throw new NotFoundException(Messages.GROUP_CANNOT_ACTIONS)
        }
      }
    } catch (error) {
      erroresFlujo.agregarErrorValidacion(nodo, error.message)
    }
  }

  async validarCertificado(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const nodo = nodoGrafo.obtenerNodo()
    const configuracion =
      (nodo.configuracion as ConfiguracionCertificadoDto) || {}

    const objects: EsquemaValidacion[] = [
      {
        object: plainToInstance(ValidarEntradaDatosCertificado, {
          mapeoConfig: configuracion.mapeoConfig,
        }),
        message: Messages.EXCEPTION_NODO_DATA_ENTRY,
      },
      {
        object: plainToInstance(ValidarDatosQR, {
          qr: configuracion.qr,
        }),
        message: Messages.EXCEPTION_NODO_CERTIFICADO_DATOS_QR,
      },
      {
        object: plainToInstance(ValidarEntradaDatosFormulario, {
          mapeoListasConfig: configuracion.mapeoListasConfig,
        }),
        message: Messages.EXCEPTION_NODO_DATA_ENTRY_LIST,
      },
    ]

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }

    try {
      // Validacion del recurso
      if (!nodo.idRecurso) {
        throw new NotFoundException(Messages.EXCEPTION_NODO_CERTIFICADO)
      }

      // Validacion de firma
      if (configuracion.firma?.tipoFirma === TipoFirma.TOKEN) {
        if (!configuracion?.firma?.grupo) {
          throw new NotFoundException(
            Messages.EXCEPTION_NODO_CERTIFICADO_FIRMA_GRUPO
          )
        }
        const grupo = await this.grupoService.buscarPorId(
          configuracion.firma.grupo,
          transaccion
        )
        if (grupo.esSolicitante) {
          throw new ConflictException(
            Messages.EXCEPTION_NODO_CERTIFICADO_FIRMA_GRUPO_SOLICITANTE
          )
        }
      } else {
        if (!configuracion?.firma?.certificado) {
          throw new NotFoundException(Messages.EXCEPTION_NODO_CERTIFICADO_FIRMA)
        }
        const firma = await this.credencialService.obtenerCertificadoPorId(
          configuracion.firma.certificado,
          transaccion
        )

        await this.credencialService.validarExpiracionCertificadoP12(
          configuracion.firma?.certificado
        )

        if (!firma.credencial || firma.credencial === '' || !firma.contrasena) {
          throw new NotFoundException(
            `El certificado "${firma.nombre}" para firma digital es inválido, se requiere actualizar este valor.`
          )
        }
      }
    } catch (error) {
      erroresFlujo.agregarErrorValidacion(nodo, error.message)
    }
  }

  async validarDecision(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    const nodo = nodoGrafo.obtenerNodo()
    const configuracion =
      (nodo.configuracion as ConfiguracionCondicionDto) || {}

    const objects: EsquemaValidacion[] = [
      {
        object: plainToInstance(ValidarEntradaDatosDecision, {
          mapeoConfig: configuracion.mapeoConfig,
        }),
        message: Messages.EXCEPTION_NODO_DATA_ENTRY,
      },
      {
        object: plainToInstance(ValidarCompuertaDecision, {
          compuertas: configuracion.compuertas,
        }),
        message: Messages.EXCEPTION_NODO_DESICION_GATE,
      },
    ]

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }
  }

  async validarMensajeria(nodoGrafo: NodoGrafo, erroresFlujo: ErroresFlujo) {
    const nodo = nodoGrafo.obtenerNodo()
    const configuracion =
      (nodo.configuracion as ConfiguracionMensajeriaDto) || {}

    const objects: EsquemaValidacion[] = [
      {
        object: plainToInstance(ValidarEntradaDatosMensajeria, {
          mapeoConfig: configuracion.mapeoConfig,
        }),
        message: Messages.EXCEPTION_NODO_DATA_ENTRY,
      },
      {
        object: plainToInstance(ValidarMensajeMensajeria, {
          mensaje: configuracion.mensaje,
        }),
        message: Messages.EXCEPTION_NODO_MESSAGE,
      },
    ]

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }
  }

  async validarPago(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const nodo = nodoGrafo.obtenerNodo()
    const configuracion = (nodo.configuracion as ConfiguracionPpeDto) || {}

    const objects: EsquemaValidacion[] = [
      {
        object: plainToInstance(ValidarProductosPpe, {
          productos: configuracion.productos,
        }),
        message: Messages.EXCEPTION_NODO_PAY_PRODUCTS,
      },
    ]

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }

    try {
      if ((configuracion.productos?.length ?? 0) > 0) {
        for (const producto of configuracion.productos) {
          if (Number(producto.cantidad) <= 0) {
            throw new NotFoundException(
              Messages.EXCEPTION_NODO_PAY_PRODUCTO_CANTIDAD
            )
          }
          if (Number(producto.precio) <= 0) {
            throw new NotFoundException(
              Messages.EXCEPTION_NODO_PAY_PRODUCTO_PRECIO
            )
          }
        }
      }

      if (!configuracion.cuentaBancaria) {
        throw new NotFoundException(Messages.EXCEPTION_NODO_PAY_BANCO)
      }

      if (!configuracion.credencialPpe) {
        throw new NotFoundException(Messages.EXCEPTION_NODO_PAY_PPE)
      }

      const credencialPpe =
        await this.credencialService.obtenerCredencialDecifradaPorId(
          configuracion.credencialPpe,
          transaccion
        )

      if (!credencialPpe.credencial || credencialPpe.credencial === '') {
        throw new NotFoundException(
          `El token de la credencial "${credencialPpe.nombre}" es inválido, se requiere actualizar este valor.`
        )
      }

      if (configuracion.credencialPpte) {
        const credencialPpte =
          await this.credencialService.obtenerCredencialDecifradaPorId(
            configuracion.credencialPpte,
            transaccion
          )
        if (!credencialPpte.credencial || credencialPpte.credencial === '') {
          throw new NotFoundException(
            `El token de la credencial "${credencialPpte.nombre}" es inválido, se requiere actualizar este valor.`
          )
        }
      }
    } catch (error) {
      erroresFlujo.agregarErrorValidacion(nodo, error.message)
    }
  }

  async validarIop(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const nodo = nodoGrafo.obtenerNodo()
    const configuracion = (nodo.configuracion as ConfiguracionIopDto) || {}
    const objects: EsquemaValidacion[] = [
      {
        object: plainToInstance(ValidarEntradaDatosIop, {
          mapeoConfig: configuracion.mapeoParams,
        }),
        message: Messages.EXCEPTION_NODO_IOP_SERVICIO_PARAMETROS,
      },
    ]

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }

    try {
      // Verificacion del recurso
      if (!nodo.idRecurso) {
        throw new NotFoundException(Messages.NOT_FOUND_RESOURCE)
      }
      const peticion = await this.peticionService.obtenerPorId(
        nodo.idRecurso,
        transaccion
      )

      // Verificacion de la credencial
      for (const encabezado of peticion.encabezados) {
        if (encabezado.dinamico) {
          const credencial =
            await this.credencialService.obtenerCredencialDecifradaPorId(
              encabezado.valor,
              transaccion
            )

          if (!credencial.credencial || credencial.credencial === '') {
            throw new NotFoundException(
              `El token de la credencial "${credencial.nombre}" es inválido, se requiere actualizar este valor.`
            )
          }
        }
      }
    } catch (error) {
      // agregar errores
      erroresFlujo.agregarErrorValidacion(nodo, error.message)
    }
  }

  async validarIopCifrado(
    nodoGrafo: NodoGrafo,
    erroresFlujo: ErroresFlujo,
    contexto?: any,
    transaccion?: EntityManager
  ) {
    const nodo = nodoGrafo.obtenerNodo()
    const configuracion = (nodo.configuracion as ConfiguracionIopDto) || {}
    const objects: EsquemaValidacion[] = [
      {
        object: plainToInstance(ValidarEntradaDatosIop, {
          mapeoConfig: configuracion.mapeoParams,
        }),
        message: Messages.EXCEPTION_NODO_IOP_SERVICIO_PARAMETROS,
      },
    ]

    const errors = await this.validarSecciones(objects)
    for (const error of errors) {
      erroresFlujo.agregarErrorValidacion(nodo, error)
    }

    try {
      // Verificacion del recurso
      if (!nodo.idRecurso) {
        throw new NotFoundException(Messages.NOT_FOUND_RESOURCE)
      }
      const peticion = await this.peticionService.obtenerPorId(
        nodo.idRecurso,
        transaccion
      )

      // Verificacion de la credencial
      for (const encabezado of peticion.encabezados) {
        if (encabezado.dinamico) {
          const credencial =
            await this.credencialService.obtenerCredencialDecifradaPorId(
              encabezado.valor,
              transaccion
            )

          if (!credencial.credencial || credencial.credencial === '') {
            throw new NotFoundException(
              `El token de la credencial "${credencial.nombre}" es inválido, se requiere actualizar este valor.`
            )
          }
        }
      }
    } catch (error) {
      // agregar errores
      erroresFlujo.agregarErrorValidacion(nodo, error.message)
    }
  }

  validarSecciones = async (esquemas: EsquemaValidacion[]) => {
    const errores: string[] = []
    for (const esquema of esquemas) {
      const validationError = await validate(esquema.object, {
        forbidNonWhitelisted: true,
        whitelist: true,
      })
      if (validationError.length > 0) {
        errores.push(esquema.message)
      }
    }
    return errores
  }

  private obtenerAcciones(data: any): AccionesFormDto[] {
    const acciones: AccionesFormDto[] = []

    function recorrer(elemento: any): void {
      if (Array.isArray(elemento)) {
        // Si es un arreglo, recorremos cada elemento.
        elemento.forEach((item) => recorrer(item))
      } else if (elemento !== null && typeof elemento === 'object') {
        // Si es un objeto y tiene la propiedad "tipo" igual a "objeto"
        if (
          typeof elemento.tipo === 'string' &&
          elemento.tipo.toLowerCase() === 'objeto' &&
          Array.isArray(elemento.acciones)
        ) {
          acciones.push(...elemento.acciones)
        }
        // Recorremos todas las propiedades del objeto
        for (const key in elemento) {
          if (Object.prototype.hasOwnProperty.call(elemento, key)) {
            recorrer(elemento[key])
          }
        }
      }
    }

    recorrer(data)
    return acciones
  }
}
