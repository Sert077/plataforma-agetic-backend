import { TipoComponente } from '@/application/entidad/constants'
import {
  CampoDto,
  FormularioEstructuraDto,
  ObjetoDto,
  SeccionDto,
  TablaDto,
  TextoEnriquecidoDto,
} from '@/application/entidad/dtos'

export type ElementoDto =
  | SeccionDto
  | TablaDto
  | ObjetoDto
  | CampoDto
  | TextoEnriquecidoDto

/**
 * Busca un elemento dado un arreglo [SeccionDto | TablaDto | ObjetoDto | CampoDto | TextoEnriquecidoDto]
 * @param array arreglo de elementos a inspeccionar
 * @param callback callback que devuelve un boolean si es el elemento que buscamos
 * @returns el primer ElementoDto que haga callback(...) === true, o undefined
 */
export function findInForm(
  array: ElementoDto[],
  callback: (
    element: ElementoDto,
    index: number,
    array: ElementoDto[]
  ) => boolean
): ElementoDto | undefined {
  for (let i = 0; i < array.length; i++) {
    const elemento = array[i]

    if (callback(elemento, i, array)) {
      return elemento
    }

    let found: ElementoDto | undefined
    switch (elemento.tipo) {
      case 'seccion':
        found = findInForm((elemento as SeccionDto).componentes, callback)
        break
      case 'objeto':
        found = findInForm((elemento as ObjetoDto).estructura, callback)
        break
      case 'tabla':
        found = findInForm((elemento as TablaDto).estructura, callback)
        break
      case 'texto-enriquecido':
        found = findInForm(
          (elemento as TextoEnriquecidoDto).estructura,
          callback
        )
        break
      default:
        found = undefined
    }

    if (found) {
      return found
    }
  }

  return undefined
}

/**
 * Busca todos los elementos en un arreglo [SeccionDto | TablaDto | ObjetoDto | CampoDto | TextoEnriquecidoDto] que cumplan el callback
 * @param array arreglo de elementos a inspeccionar
 * @param callback true si es el elemento que se busca
 * @returns un arreglo con todos los ElementoDto que hagan callback(...) === true
 */
export function filterInForm(
  array: ElementoDto[],
  callback: (
    element: ElementoDto,
    index: number,
    array: ElementoDto[]
  ) => boolean
): ElementoDto[] {
  const results: ElementoDto[] = []

  for (let i = 0; i < array.length; i++) {
    const elemento = array[i]

    if (callback(elemento, i, array)) {
      results.push(elemento)
    }

    let hijos: ElementoDto[] = []
    switch (elemento.tipo) {
      case 'seccion':
        hijos = (elemento as SeccionDto).componentes
        break
      case 'objeto':
        hijos = (elemento as ObjetoDto).estructura
        break
      case 'tabla':
        hijos = (elemento as TablaDto).estructura
        break
      case 'texto-enriquecido':
        hijos = (elemento as TextoEnriquecidoDto).estructura
        break
      default:
        hijos = []
    }

    if (hijos.length > 0) {
      results.push(...filterInForm(hijos, callback))
    }
  }

  return results
}

export function mapForm(
  array: ElementoDto[],
  callback: (
    element: ElementoDto,
    index: number,
    array: ElementoDto[]
  ) => ElementoDto
): ElementoDto[] {
  return array.map((elemento, index, arr) => {
    // Aplicar el callback para obtener el nuevo elemento transformado
    const newElemento = callback(elemento, index, arr)

    // Obtener los hijos del elemento original según su tipo
    let originalChildren: ElementoDto[] | undefined
    switch (elemento.tipo) {
      case 'seccion':
        originalChildren = (elemento as SeccionDto).componentes
        break
      case 'objeto':
        originalChildren = (elemento as ObjetoDto).estructura
        break
      case 'tabla':
        originalChildren = (elemento as TablaDto).estructura
        break
      case 'texto-enriquecido':
        originalChildren = (elemento as TextoEnriquecidoDto).estructura
        break
      default:
        originalChildren = undefined
    }

    // Mapear recursivamente los hijos originales
    const mappedChildren = originalChildren
      ? mapForm(originalChildren, callback)
      : undefined

    // Asignar los hijos mapeados al nuevo elemento según su tipo
    switch (newElemento.tipo) {
      case 'seccion':
        ;(newElemento as SeccionDto).componentes =
          (mappedChildren as Array<ObjetoDto | TablaDto>) || []
        break
      case 'objeto':
        ;(newElemento as ObjetoDto).estructura =
          (mappedChildren as CampoDto[]) || []
        break
      case 'tabla':
        ;(newElemento as TablaDto).estructura =
          (mappedChildren as CampoDto[]) || []
        break
      case 'texto-enriquecido':
        ;(newElemento as TextoEnriquecidoDto).estructura =
          (mappedChildren as CampoDto[]) || []
        break
      default:
        // No hay hijos que asignar
        break
    }

    return newElemento
  })
}

export function buscarEnJson(
  json: any,
  campo: string,
  encontrados: Array<any> = []
): any[] {
  if (typeof json !== 'object' || json === null) return encontrados

  if (Array.isArray(json)) {
    for (const item of json) {
      buscarEnJson(item, campo, encontrados)
    }
  } else {
    //Mapea los atributos de un objeto
    for (const key of Object.keys(json)) {
      const value = json[key]

      if (
        key === campo &&
        value !== undefined &&
        !encontrados.includes(value)
      ) {
        encontrados.push(value)
      }

      if (typeof value === 'object' && value !== null) {
        buscarEnJson(value, campo, encontrados)
      }
    }
  }

  return encontrados
}

export function obtenerCodigosObjetos(formulario: FormularioEstructuraDto) {
  const objetos = filterInForm(formulario.cuerpo.componentes, (elemento) => {
    return (
      elemento.tipo === TipoComponente.OBJETO ||
      elemento.tipo === TipoComponente.TEXTO_ENRIQUECIDO
    )
  })

  return objetos.map((objeto) => (objeto as ObjetoDto).nombre)
}
