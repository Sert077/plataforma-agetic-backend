import { BaseService } from '@/common/base'
import { Messages } from '@/common/constants/response-messages'
import {
  mapearObjeto,
  MapperType,
  obtenerValoresObjeto,
  SELECT_SEPARATOR,
} from '@/common/utils/mapper'
import {
  crearReglasNumero,
  crearReglasTexto,
  RulesValidator,
  typeCampo,
} from '@/common/validation/formulario/RulesValidator'
import { obtenerPatronPorNombre } from '@/common/validation/formulario/patrones'
import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { TipoCampo, TipoComponente, TipoValidacion } from '../constants'
import { EvaluadorExpresionService } from './evaluador-expresion.service'
import { DataIntegrity } from './validacion/util/integridad-datos'
import { componentesConIntegridad } from './validacion/util/integridad-datos-estructura'
import { obtenerValidadorFecha } from '@/common/validation/formulario/validador-fechas'
import { EMPTY_STRING } from '@/common/constants'
import {
  CampoDto,
  CuerpoDto,
  FormularioEstructuraDto,
  ObjetoDto,
  SeccionDto,
  TablaDto,
  TextoEnriquecidoDto,
} from '../dtos'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { EntityManager } from 'typeorm'

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const tiposCampoSinValidacion: TipoCampo[] = [
  TipoCampo.INFORMACION,
  TipoCampo.ENLACE,
  TipoCampo.TITULO,
  TipoCampo.CONTEXTO,
  TipoCampo.IMAGEN,
  TipoCampo.LOGO,
]

export const tipoValicionConMaxMinLength = [
  TipoValidacion.TEXTO,
  TipoValidacion.ALFANUMERICO,
]

@Injectable()
export class ValidarFormularioService extends BaseService {
  constructor(
    private readonly evaluadorExpresionService: EvaluadorExpresionService,
    private readonly iopService: IOPService
  ) {
    super()
  }

  /**
   * Valida los campos del formulario según las reglas de configuracion: requerido, maxLength, minLength, tipo, etc.
   * Ademas, valida la integridad de datos para campos deshabilitados.
   *
   * @param formulario - Objeto que representa la estructura del formulario.
   * @param formDetalle - Objeto con los datos actuales del formulario.
   * @param integridadFormDetalle - Objeto con los hashes para verificar la integridad de datos.
   * @param parcial - true: convierte todos los campos en opcionales, false: considera la configuración de campos
   *
   * @throws PreconditionFailedException - Si los datos del formulario no cumplen con las reglas de validación o la integridad.
   */
  async validarReglas(
    formulario: FormularioEstructuraDto,
    formDetalle: any,
    integridadFormDetalle?: any,
    parcial?: boolean,
    transaccion?: EntityManager
  ) {
    const { valido, errores } = await this.validarCuerpo(
      formulario.cuerpo,
      formDetalle,
      integridadFormDetalle,
      parcial,
      transaccion
    )

    if (!valido) {
      throw new PreconditionFailedException(
        `${Messages.VALIDATION_FAILED} ${errores?.join(' | ')}`
      )
    }
  }

  private async validarCuerpo(
    cuerpo: CuerpoDto,
    detalleFormulario: any,
    integridadFormDetalle: any,
    parcial?: boolean,
    transaccion?: EntityManager
  ) {
    const erroresCuerpo = await this.validarComponentes(
      cuerpo.componentes,
      detalleFormulario,
      integridadFormDetalle,
      parcial,
      transaccion
    )

    return { valido: !erroresCuerpo, errores: erroresCuerpo }
  }

  private async validarComponentes(
    componentes: (ObjetoDto | TablaDto | TextoEnriquecidoDto | SeccionDto)[],
    formDetalle: any,
    integridadFormDetalle: any,
    parcial?: boolean,
    transaccion?: EntityManager
  ) {
    const erroresFormulario: string[][] = []

    for (const componente of componentes) {
      const tipoComponente = componente?.tipo as TipoComponente

      if (tipoComponente === TipoComponente.SECCION) {
        const seccion = componente as SeccionDto

        if (seccion.multiple) {
          seccion.componentes.forEach((componente) => {
            const erroresTabla = this.validarTabla(
              componente as TablaDto,
              formDetalle,
              parcial
            )
            if (erroresTabla) erroresFormulario.push(erroresTabla)
          })
        } else {
          const erroresSeccion = await this.validarComponentes(
            seccion.componentes,
            formDetalle,
            integridadFormDetalle,
            parcial,
            transaccion
          )
          if (erroresSeccion) erroresFormulario.push(erroresSeccion)
        }

        continue
      }

      if (tipoComponente === TipoComponente.TEXTO_ENRIQUECIDO) {
        const errores = this.validarTextoEnriquecido(
          componente as TextoEnriquecidoDto,
          formDetalle,
          integridadFormDetalle
        )
        if (errores) erroresFormulario.push(errores)
        continue
      }

      if (tipoComponente === TipoComponente.OBJETO) {
        const erroresObjeto = await this.validarObjeto(
          componente as ObjetoDto,
          formDetalle,
          integridadFormDetalle,
          parcial,
          transaccion
        )
        if (erroresObjeto) erroresFormulario.push(erroresObjeto)
        continue
      }

      if (tipoComponente === TipoComponente.TABLA) {
        const erroresTabla = this.validarTabla(
          componente as TablaDto,
          formDetalle,
          parcial
        )
        if (erroresTabla) erroresFormulario.push(erroresTabla)
        continue
      }
    }

    const erroresForm = erroresFormulario.flat()

    return erroresForm.length > 0 ? erroresForm : null
  }

  private async validarObjeto(
    componente: ObjetoDto,
    formDetalle: any,
    integridadFormDetalle: any,
    parcial?: boolean,
    transaccion?: EntityManager
  ) {
    const nombre = componente.nombre
    const valores = formDetalle?.[nombre]?.valores
    const integridadObjeto = integridadFormDetalle?.[nombre]

    if (!Array.isArray(valores) || valores.length === 0) {
      return [`${componente.titulo}:  No se encontraron datos.`]
    }

    if (valores.length > 1) {
      return [`${componente.titulo}:  Máximo 1 valor.`]
    }

    const datos = valores[0]

    const erroresIntegridadAccion = await this.validarIntegridadAccion(
      componente,
      datos,
      parcial,
      transaccion
    )

    if (erroresIntegridadAccion) return erroresIntegridadAccion

    if (integridadObjeto) {
      const erroresIntegridad = this.validarIntegridadComponente(
        componente,
        datos,
        integridadObjeto
      )
      if (erroresIntegridad) return erroresIntegridad
    }

    const erroresComponente = this.validarComponente(componente, datos, parcial)

    return erroresComponente
  }

  private validarTextoEnriquecido(
    componente: TextoEnriquecidoDto,
    formDetalle: any,
    integridadFormDetalle: any
  ) {
    const nombre = componente.nombre
    const valores = formDetalle?.[nombre]?.valores
    const integridadObjeto = integridadFormDetalle?.[nombre]

    if (!Array.isArray(valores) || valores.length === 0) {
      return [`${componente.titulo}:  No se encontraron datos.`]
    }

    if (valores.length > 1) {
      return [`${componente.titulo}:  Máximo 1 valor.`]
    }

    const datos = valores[0]

    const erroresClaves = this.validarClavesComponente(componente, datos)
    if (erroresClaves) return erroresClaves

    if (!integridadObjeto) return null

    const erroresIntegridad = this.validarIntegridadComponente(
      componente,
      datos,
      integridadObjeto
    )

    return erroresIntegridad
  }

  private validarTabla(
    componente: TablaDto,
    formDetalle: any,
    parcial?: boolean
  ) {
    const items = formDetalle?.[componente.nombre]?.valores

    if (!Array.isArray(items)) return null

    const erroresFilas: string[][] = []

    items.forEach((item, index) => {
      const erroresComponente = this.validarComponente(
        componente,
        item,
        parcial,
        index + 1
      )
      if (erroresComponente) erroresFilas.push(erroresComponente)
    })

    const erroresTabla = erroresFilas.flat()

    return erroresTabla.length > 0 ? erroresTabla : null
  }

  private validarComponente(
    componente: ObjetoDto | TablaDto,
    datos: any,
    parcial?: boolean,
    numero?: number
  ) {
    const erroresComponente: string[] = []

    const erroresClaves = this.validarClavesComponente(
      componente,
      datos,
      numero
    )

    if (erroresClaves) return erroresClaves

    for (const campo of componente.estructura) {
      if (tiposCampoSinValidacion.includes(campo.tipo as TipoCampo)) continue

      if (!this.esCampoVisible(campo, datos)) continue

      const valorCampo = datos?.[campo.nombre]
      const PREFIX = `${componente.titulo}${numero ? `.${numero}` : EMPTY_STRING}.${campo.nombre}`

      if (campo.tipo === TipoCampo.SELECCION) {
        const erroresCampo = this.validarCampoSeleccion(
          campo,
          valorCampo,
          parcial
        )
        if (erroresCampo) erroresComponente.push(`${PREFIX}: ${erroresCampo}`)
      } else if (campo.tipo === TipoCampo.ARCHIVO) {
        const erroresCampo = this.validarCampoArchivo(
          campo,
          valorCampo,
          parcial
        )
        if (erroresCampo) erroresComponente.push(`${PREFIX}: ${erroresCampo}`)
      } else {
        const erroresCampo = this.validarCampo(campo, valorCampo, parcial)
        if (erroresCampo) erroresComponente.push(`${PREFIX}: ${erroresCampo}`)
      }
    }

    return erroresComponente.length > 0 ? erroresComponente : null
  }

  private validarIntegridadComponente(
    componente: any,
    datos: any,
    integridadDatos?: any
  ) {
    const esComponenteConIntegridad = componentesConIntegridad.includes(
      componente?.tipo as TipoComponente
    )
    if (!esComponenteConIntegridad) return null

    const erroresIntegridad: string[] = []

    const esValido = DataIntegrity.verificarHash(
      datos,
      integridadDatos.camposDeshabilitados,
      integridadDatos.hash
    )

    if (!esValido) {
      erroresIntegridad.push(
        `${componente.titulo}: Los campos deshabilitados de este objeto fueron modificados.`
      )
    }

    return erroresIntegridad.length > 0 ? erroresIntegridad : null
  }

  private validarClavesComponente(
    componente: any,
    datos: any,
    numero?: number
  ) {
    const clavesEsperadas = componente.estructura.map((campo) => campo.nombre)
    const clavesEntrada = Object.keys(datos)

    const clavesInvalidas = clavesEntrada.filter((clave) => {
      // Se considera clave valida si contiene 2 guiones bajos.
      // Ejemplo: "XKDF864HFT_estadoCivil_C" (Para objetos dependientes)
      const cantidadGuionesBajos = (clave.match(/_/g) || []).length
      return (
        ![...clavesEsperadas, 'acciones'].includes(clave) &&
        cantidadGuionesBajos !== 2
      )
    })

    const erroresClaves = clavesInvalidas.map((clave) => {
      const PREFIX = `${componente.titulo}${numero ? `.${numero}` : EMPTY_STRING}`
      return `${PREFIX}.${clave}: No es una propiedad válida.`
    })

    return erroresClaves.length > 0 ? erroresClaves : null
  }

  private esCampoVisible(campo: CampoDto, datos: any) {
    const expresionVisibilidad = campo?.visibilidad?.expresion

    if (!expresionVisibilidad) {
      return true
    }

    const { evaluacion: esVisible } =
      this.evaluadorExpresionService.evaluarExpresion(
        expresionVisibilidad,
        obtenerValoresObjeto(datos)
      )

    return esVisible
  }

  private validarCampo(
    campo: CampoDto,
    valorCampo: any,
    parcial: boolean = false
  ) {
    const validacionConfig = campo?.validacion
    const tipoValidacion = validacionConfig?.tipo
    const esRequerido = parcial ? false : campo.requerido
    const type = typeCampo?.[campo.tipo] || 'string'
    const { minimo, maximo } = validacionConfig || {}

    let reglasMaxMin: Record<string, any> = {}
    if (tipoValicionConMaxMinLength.includes(tipoValidacion)) {
      reglasMaxMin = crearReglasTexto({ minimo, maximo })
    } else if (tipoValidacion === TipoValidacion.NUMERICO) {
      reglasMaxMin = crearReglasNumero({ minimo, maximo })
    }

    const patronPredefinido = obtenerPatronPorNombre(tipoValidacion)
    const esPersonalizado = tipoValidacion === TipoValidacion.PERSONALIZADO
    const esFecha = tipoValidacion === TipoValidacion.FECHA

    const erroresCampo = RulesValidator.validate(valorCampo, {
      required: esRequerido ? 'Este campo es requerido' : undefined,
      type: {
        value: type,
        message: `Debe ser de tipo ${type}`,
      },
      ...reglasMaxMin,
      pattern: esPersonalizado
        ? {
            value: new RegExp(validacionConfig?.config?.regex ?? ''),
            message:
              validacionConfig?.config?.mensaje ??
              'No cumple con el formato esperado',
          }
        : patronPredefinido,
      validate: esFecha
        ? obtenerValidadorFecha(valorCampo, validacionConfig.config)
        : undefined,
    })

    return erroresCampo.length > 0 ? erroresCampo : null
  }

  private validarCampoSeleccion(
    campo: CampoDto,
    valorCampo: any,
    parcial: boolean = false
  ) {
    const { multiple, opciones, fuenteDatos } = campo.seleccionConfig!
    const esDinamico = fuenteDatos === 'dinamico'
    const esRequerido = parcial ? false : campo.requerido

    const erroresCampo = RulesValidator.validate(valorCampo, {
      required: esRequerido ? 'Este campo es requerido' : undefined,
      type: multiple
        ? {
            value: 'object',
            message: 'Debe ser de tipo array',
          }
        : { value: 'string', message: 'Debe ser de tipo string' },
      validate: esDinamico
        ? undefined
        : () => this.validarValorSeleccionado(valorCampo, opciones),
    })

    return erroresCampo.length > 0 ? erroresCampo : null
  }

  private validarCampoArchivo(
    campo: CampoDto,
    valorCampo: any,
    parcial: boolean = false
  ) {
    const esRequerido = parcial ? false : campo.requerido

    const erroresCampo = RulesValidator.validate(valorCampo, {
      required: esRequerido ? 'Este campo es requerido' : undefined,
      type: {
        value: 'object',
        message: 'Debe ser de tipo array',
      },
      validate: () => {
        const sonUUIDs = valorCampo.every(
          (idArchivo) =>
            typeof idArchivo === 'string' && UUID_REGEX.test(idArchivo)
        )
        if (!sonUUIDs) {
          return 'Los identificadores deben ser de tipo UUID'
        }
      },
    })

    return erroresCampo.length > 0 ? erroresCampo : null
  }

  private validarValorSeleccionado(
    valor: string | string[],
    opciones: { nombre: string; titulo: string }[]
  ): string | undefined {
    const esMultiple = Array.isArray(valor)

    const opcionesValidas = new Set(
      opciones.map(
        (opcion) => `${opcion.nombre}${SELECT_SEPARATOR}${opcion.titulo}`
      )
    )

    if (esMultiple) {
      const opcionesDesconocidas = valor.filter(
        (op) => !opcionesValidas.has(op)
      )

      if (opcionesDesconocidas.length > 0) {
        return `Los valores permitidos son: ${Array.from(opcionesValidas).join(', ')}`
      }
    } else {
      if (!opcionesValidas.has(valor)) {
        return `Los valores permitidos son: ${Array.from(opcionesValidas).join(', ')}`
      }
    }

    return undefined
  }

  private async validarIntegridadAccion(
    componente: ObjetoDto,
    datosObjeto: any,
    parcial?: boolean,
    transaccion?: EntityManager
  ) {
    for (const accion of componente.acciones) {
      const idIop = datosObjeto?.acciones?.[accion.nombre]
      if (parcial && !idIop) continue

      if (!parcial && !idIop) {
        return [
          `${componente.titulo}: La acción ${accion.titulo} es obligatoria.`,
        ]
      }

      const iop = await this.iopService.obtenerPorId(idIop, transaccion)
      const hashEntrada = iop.entrada.hash

      const parametros = mapearObjeto(
        datosObjeto,
        (accion?.mapeoParams as MapperType[]) ?? [],
        true
      )
      const parametrosRuta = mapearObjeto(
        datosObjeto,
        (accion?.mapeoParamsRuta as MapperType[]) ?? [],
        true
      )
      const body = mapearObjeto(
        datosObjeto,
        (accion?.mapeoBody as MapperType[]) ?? [],
        true
      )

      const request = {
        body,
        parametros,
        parametrosRuta,
      }

      const erroresIntegridad: string[] = []

      const esValido = DataIntegrity.verifyHash(hashEntrada, request)

      if (!esValido) {
        erroresIntegridad.push(
          `${componente.titulo}: Los campos contrastados fueron modificados.`
        )
      }

      return erroresIntegridad.length > 0 ? erroresIntegridad : null
    }
  }
}
