import {
  codigoSesion,
  ObjetoSesionType,
  SesionType,
} from '@/application/tramite/service/mapper/types/entradaNodos'
import { EMPTY_STRING, PREFIJO_CAMPO_SESION } from '../constants'
import {
  formatDate,
  formatoNoEstandar,
  formatTime,
  isValidDate,
  isValidTime,
} from './date'
import { LoggerService } from '@/core/logger'
import { PreconditionFailedException } from '@nestjs/common'
import dayjs from 'dayjs'

export const SELECT_SEPARATOR = '::'
export const COMMA = ', '
const TIME_FORMAT = 'hh:mm A'
const DATE_FORMAT_PDF = 'DD/MM/YYYY'
const DATE_FORMAT_FORM = 'YYYY-MM-DD'

export interface MapperType {
  origen: string
  estatico: boolean
  destino: string
  tipoDestino?: string
  tipoOrigen?: string
}

export interface MapperListaType {
  rutaListaOrigen: string
  rutaListaDestino: string
  mapeoConfig: MapperType[]
}

export function tieneValor(value: unknown): boolean {
  return value !== undefined && value !== null && value !== ''
}

export const obtenerParteOpcion = (valor: string, parte: 'label' | 'value') => {
  const [value, label] = valor.split(SELECT_SEPARATOR)
  return parte === 'label' ? label : value
}

export const capitalizarTexto = (texto: string) => {
  if (!texto) return ''
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export const obtenerCodigos = (mapeoConfig: MapperType[]) => {
  const codigosOrigenes = mapeoConfig
    ?.filter((mc) => !mc.estatico)
    .map((mp) => {
      const codigoOrigen = mp.origen.split('.')[0]
      return codigoOrigen
    })
  const codigosOrigenesUnicos = Array.from(new Set(codigosOrigenes))
  return codigosOrigenesUnicos
}

export function obtenerLista(obj: any, ruta?: string) {
  if (!ruta) {
    return obj
  }
  const keys = ruta.split('.')
  return keys.reduce((acc, key) => acc && acc[key], obj)
}

export const transformarValor = (
  input: any,
  type: 'value' | 'label',
  tipoDestino?: string
): string | any => {
  if (typeof input !== 'string') {
    return input
  }
  if (!input.includes(SELECT_SEPARATOR)) {
    return input
  }
  const valorOpcion = obtenerParteOpcion(input, type)
  if (tipoDestino === 'number' && type === 'value') {
    const value = valorOpcion as any
    if (isNaN(value) || value === null || value === '') {
      return value
    }
    return Number(value)
  }
  return valorOpcion
}

/**
 * Mapea datos de entrada y salida para peticiones de formulario.
 * */
export const mapearObjeto = (
  objetoOrigen: any,
  mapeoConfig: MapperType[],
  transformarValores: boolean = false
) => {
  const resultado = {}
  for (const { origen, destino, tipoDestino } of mapeoConfig) {
    let valor = getNestedProperty(objetoOrigen, origen)
    if (transformarValores) {
      valor = transformarValor(valor, 'value', tipoDestino)
    }
    if (valor !== undefined) {
      setNestedProperty(resultado, destino, valor)
    }
  }
  return resultado
}

/**
 * Formatea campos de tipo number a número.
 * Ejemplo: "7" -> 7
 */
const convertirANumero = (value: any) => {
  if (typeof value === 'number') {
    return value
  }
  if (isNaN(value)) {
    throw new PreconditionFailedException(
      `El valor ${value} no es un numero válido.`
    )
  }
  return Number(value)
}

/**
 * Formatea campos de tipo date a formato estandar.
 * Ejemplo: "22/08/1992" -> "1992-08-22"
 */
const convertirAFechaStandar = (value: any) => {
  if (!isValidDate(value)) {
    throw new PreconditionFailedException(
      `El valor ${value} no es un formato de fecha válida`
    )
  }
  const fechaNoEstandar = formatoNoEstandar.find((fp) =>
    dayjs(value, fp, true).isValid()
  )
  return fechaNoEstandar ? formatDate(value, DATE_FORMAT_FORM) : value
}

const formatearValor = (
  valor: any,
  parteOpcion: 'label' | 'value',
  mapeo: MapperType
) => {
  const { tipoDestino, tipoOrigen } = mapeo

  if (!tieneValor(valor)) {
    return valor
  }

  if (tipoDestino === 'boolean') {
    if (typeof valor !== 'boolean') {
      throw new PreconditionFailedException(
        `El valor ${valor} no es un booleano valido.`
      )
    }
    return valor
  }

  if (tipoDestino === 'date') {
    return convertirAFechaStandar(valor)
  }

  // Formatea opción simple. Ejemplo:
  // parteOpcion === "label" : "F::Femenino" -> "Femenino"
  // parteOpcion === "value" : "F::Femenino" -> "F"
  const esOpcionSimple =
    typeof valor === 'string' && valor.includes(SELECT_SEPARATOR)
  if (esOpcionSimple) {
    valor = obtenerParteOpcion(valor, parteOpcion)
  }

  // Formatea opción multiple. Ejemplo:
  // parteOpcion === "label" : ["U::User", "A::Admin" ] -> "User, Admin"
  // parteOpcion === "value" : ["U::User", "A::Admin" ] -> "U, A"
  const esOpcionMultiple =
    Array.isArray(valor) &&
    valor.every((v) => typeof v === 'string' && v.includes(SELECT_SEPARATOR))
  if (esOpcionMultiple) {
    valor = valor
      .map((item: string) => obtenerParteOpcion(item, parteOpcion))
      .join(COMMA)
  }

  if (tipoDestino === 'number') {
    return convertirANumero(valor)
  }

  if (tipoDestino === 'string') {
    if (tipoOrigen === 'date') valor = formatDate(valor, DATE_FORMAT_PDF)
    if (tipoOrigen === 'boolean') valor = valor ? 'SI' : 'NO'

    return String(valor)
  }

  return valor
}

/**
 * Mapea campos entre nodos en el flujo
 */
export const mapearDatos = (
  objetoOrigen: any,
  mapeoConfig: MapperType[],
  valorOpcion: 'label' | 'value' = 'value'
) => {
  const resultado = {}
  for (const mapeo of mapeoConfig) {
    const { origen, destino, estatico } = mapeo
    let valor = estatico ? origen : getNestedProperty(objetoOrigen, origen)

    const esCampoSesion = destino.includes(PREFIJO_CAMPO_SESION)

    if (!esCampoSesion) {
      valor = formatearValor(valor, valorOpcion, mapeo)
    }

    if (valor !== undefined) {
      setNestedProperty(resultado, destino, valor)
    }
  }
  return resultado
}

/**
 * Mapea listas entre nodos en el flujo
 */
export const mapearDatosLista = (
  objetoOrigen: any,
  mapeoListaConfig: MapperListaType,
  valorOpcion: 'label' | 'value' = 'value'
) => {
  const listaOrigen = obtenerDatosLista(
    objetoOrigen,
    mapeoListaConfig.rutaListaOrigen
  )
  const esArray = Array.isArray(listaOrigen)

  const listaResult = esArray
    ? listaOrigen.map((item: any) => {
        return mapearDatos(item, mapeoListaConfig.mapeoConfig, valorOpcion)
      })
    : []

  return { [mapeoListaConfig.rutaListaDestino]: listaResult }
}

export function obtenerDatosLista(obj: any, ruta?: string) {
  if (!ruta) {
    return obj
  }
  const keys = ruta.split('.')
  return keys.reduce((acc, key) => acc && acc[key], obj)
}

const setNestedProperty = (objeto: any, ruta: string, valor: any) => {
  const keys = ruta.split('.')
  let current = objeto
  while (keys.length > 1) {
    const key = keys.shift() as string
    if (!current[key]) {
      current[key] = {}
    }
    current = current[key]
  }
  current[keys[0]] = valor
}

const getNestedProperty = (objeto: any, ruta: string) => {
  const keys = ruta.split('.')
  let current = objeto
  for (const key of keys) {
    if (current[key] === undefined) {
      return undefined
    }
    current = current[key]
  }
  return current
}

//METODOS PARA VALORES DE SELECCIONABLES

export const obtenerValor = (input: any, type: 'value' | 'label'): string => {
  if (typeof input !== 'string') {
    return input
  }
  if (!input.includes(SELECT_SEPARATOR)) {
    return input
  }
  return obtenerParteOpcion(input, type)
}

/**
 * Recorre todas las propiedades y transforma su valor
 * Por ejemplo: si el valor es "F::Femenino" devuelve "F"
 *
 *
 * @param {any} objeto - El objeto que se quiere recorrer.
 * @returns {Record<string, any>} Un nuevo objeto con las mismas claves
 *                                pero con valores transformados.
 */
export const obtenerValoresObjeto = (objeto: any) => {
  const contexto: Record<string, any> = {}
  for (const key in objeto) {
    contexto[key] = obtenerValor(objeto[key], 'value')
  }
  return contexto
}

/*
 * Formatea los valores a texto.
 * Se usa para PDF (tablas y contexto) y template de correos
 */
export const formatearValorCampo = (
  valorCampo: string | number | string[] | boolean
): string => {
  if (typeof valorCampo === 'string') {
    if (isValidDate(valorCampo)) {
      return formatDate(valorCampo, DATE_FORMAT_PDF)
    }

    if (isValidTime(valorCampo)) {
      return formatTime(valorCampo, TIME_FORMAT)
    }

    const esSeleccion = valorCampo.includes(SELECT_SEPARATOR)
    if (esSeleccion) {
      return obtenerParteOpcion(valorCampo, 'label')
    }

    return String(valorCampo)
  }

  if (typeof valorCampo === 'object' && Array.isArray(valorCampo)) {
    const esSeleccionMultiple = valorCampo.some((item) =>
      item.includes(SELECT_SEPARATOR)
    )

    if (esSeleccionMultiple) {
      return valorCampo
        .map((item) => obtenerParteOpcion(item, 'label'))
        .join(COMMA)
    }

    return String(valorCampo)
  }

  if (typeof valorCampo === 'boolean') {
    return valorCampo ? 'SI' : 'NO'
  }

  if (typeof valorCampo === 'number') {
    return String(valorCampo)
  }

  return String(valorCampo ? valorCampo : EMPTY_STRING)
}

export const formatearContexto = (contexto: Record<string, any>) => {
  return Object.entries(contexto).reduce((contexto, [key, value]) => {
    if (value !== null && value !== undefined) {
      return {
        ...contexto,
        [key]: formatearValorCampo(value as any),
      }
    }
    return contexto
  }, {})
}

// MAPEO CONFIG POR DEFECTO
const tiposDatosSesion: SesionType[] = ['solicitante', 'operador']
export const obtenerMapeoConfigSesion = (formulario: any) => {
  const objetosSesion = formulario.contenedor.cuerpo.componentes.filter(
    (componente) => tiposDatosSesion.includes(componente.datosSesion)
  ) as ObjetoSesionType[]

  const mapeoConfigSesion = objetosSesion
    .map((objetoSesion) =>
      objetoSesion.estructura
        .filter((campo) => campo.nombre.startsWith(PREFIJO_CAMPO_SESION))
        .map((campo) => {
          return {
            origen: `${codigoSesion[objetoSesion.datosSesion]}.${campo.nombre}`,
            destino: `${objetoSesion.nombre}.${campo.nombre}`,
            estatico: false,
          }
        })
    )
    .flat()

  return mapeoConfigSesion
}

//UTILITARIOS

export const limpiarVariablesIndefinidas = (obj: any) => {
  return Object.fromEntries(
    Object.entries(obj).filter(
      // eslint-disable-next-line
      ([_, value]) => value !== undefined && value !== ''
    )
  )
}

type Detalle = {
  componente: string
  tipo: string
  multiple: boolean
  valores: Array<Record<string, any>> // Puedes ajustar el tipo según la estructura de tus valores
}
type DetalleMaper = Record<string, Detalle>

export const fucionarDosDetallesFormulario = (
  archivoDetalle: DetalleMaper,

  detalleMaper: DetalleMaper
): DetalleMaper => {
  const logger = LoggerService.getInstance()
  logger.info(
    '--------------------------------------- Se Fucionaran------------------------------------'
  )

  // Crear un nuevo objeto para almacenar los resultados fusionados
  const mergedObject: DetalleMaper = {}
  // Función auxiliar para fusionar valores
  const mergeValores = (
    valorArchivo: Record<string, any>,
    valorMaper: Record<string, any>
  ): Record<string, any> => {
    const merged = { ...valorArchivo } // Comenzar con los valores de archivoDetalle
    for (const key in valorMaper) {
      // Solo asignar si el valor en detalleMaper no es null o undefined
      if (valorMaper[key] !== null && valorMaper[key] !== undefined) {
        merged[key] = valorMaper[key]
      }
    }
    return merged
  }

  for (const [key, archivoValue] of Object.entries(archivoDetalle)) {
    const mapeoValue = detalleMaper[key]
    if (mapeoValue) {
      // Si la clave existe en detalleMaper
      if (archivoValue.valores && mapeoValue.valores) {
        // Fusionar los arrays de valores
        const newArrayValores = archivoValue.valores.map(
          (valorArchivo, index) => {
            const valorMaper = mapeoValue.valores[index] || {}
            return mergeValores(valorArchivo, valorMaper)
          }
        )
        mergedObject[key] = {
          ...mapeoValue, // Copiar propiedades de detalleMaper
          valores: newArrayValores, // Asignar el nuevo array fusionado
        }
      } else {
        // Si no hay valores, simplemente copiar el objeto de detalleMaper
        mergedObject[key] = { ...mapeoValue }
      }
    } else {
      // Si la clave no existe en detalleMaper, copiar de archivoDetalle
      mergedObject[key] = { ...archivoValue }
    }
  }

  return mergedObject
}
