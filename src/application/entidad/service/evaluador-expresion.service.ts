import { Operacion } from '@/application/flujo/constant'
import {
  CompuertaDto,
  ConfigListaDto,
} from '@/application/flujo/dto/nodo-condicion.dto'
import { RutaDto } from '@/application/flujo/dto/nodo-derivador.dto'
import { SalidaDatoDto, TratamientoDto } from '@/application/flujo/dto'
import { Messages } from '@/common/constants/response-messages'
import {
  Injectable,
  NotAcceptableException,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import dayjs from 'dayjs'
import { FunctionNode, all, create, factory } from 'mathjs'
import { FormateoListaDto } from '@/application/flujo/dto/nodo-tarea.dto'
import { funcionesTransformacion } from '../util/funcionesTransformacion'

export type ContextoDto = Record<string, string | number | boolean>

@Injectable()
export class EvaluadorExpresionService {
  validarScope(scope: any) {
    for (const key in scope) {
      if (Object.prototype.hasOwnProperty.call(scope, key)) {
        const value = scope[key]
        if (
          typeof value !== 'string' &&
          typeof value !== 'number' &&
          typeof value !== 'boolean'
        )
          return {
            valido: false,
            mensaje: `Las variables definidas deben ser de tipo string, number o boolean y la variable "${key}" es de tipo ${typeof value}`,
          }
      }
    }
    return {
      valido: true,
    }
  }

  validarExpresion(expresion) {
    const allWithCustomFunctions = {
      ...all,
      createEqual: factory(
        'equal',
        [],
        () =>
          function equal(a: string | number, b: string | number) {
            return a === b
          }
      ),

      createUnequal: factory(
        'unequal',
        [],
        () =>
          function unequal(a: string | number, b: string | number) {
            return a !== b
          }
      ),

      createSmaller: factory(
        'smaller',
        [],
        () =>
          function smaller(a: string | number, b: string | number) {
            return a < b
          }
      ),

      createSmallerEq: factory(
        'smallerEq',
        [],
        () =>
          function smallerEq(a: string | number, b: string | number) {
            return a <= b
          }
      ),

      createLarger: factory(
        'larger',
        [],
        () =>
          function larger(a: string | number, b: string | number) {
            return a > b
          }
      ),

      createLargerEq: factory(
        'largerEq',
        [],
        () =>
          function largerEq(a: string | number, b: string | number) {
            return a >= b
          }
      ),

      createCompare: factory(
        'compare',
        [],
        () =>
          function compare(a: string | number, b: string | number) {
            return a > b ? 1 : a < b ? -1 : 0
          }
      ),

      // Funciones extras
      createDate: factory(
        'today',
        [],
        () =>
          function () {
            return dayjs().format('YYYY-MM-DD HH:mm:ss')
          }
      ),
      createDiffDays: factory(
        'diffDays',
        [],
        () =>
          function (dateUno: string, dateDos: string) {
            return dayjs(dateUno).diff(dayjs(dateDos), 'days')
          }
      ),
      createDiffMonths: factory(
        'diffMonths',
        [],
        () =>
          function (dateUno: string, dateDos: string) {
            return dayjs(dateUno).diff(dayjs(dateDos), 'months')
          }
      ),
      createDiffYears: factory(
        'diffYears',
        [],
        () =>
          function (dateUno: string, dateDos: string) {
            return dayjs(dateUno).diff(dayjs(dateDos), 'years')
          }
      ),
      createAddDays: factory(
        'addDays',
        [],
        () =>
          function (date: string, cantidad: number) {
            return dayjs(date).add(cantidad, 'days').format('YYYY-MM-DD')
          }
      ),
      createSubtractDays: factory(
        'subtractDays',
        [],
        () =>
          function (date: string, cantidad: number) {
            return dayjs(date).subtract(cantidad, 'days').format('YYYY-MM-DD')
          }
      ),
      createFormatDate: factory(
        'formatDate',
        [],
        () =>
          function (date: string, formato: string) {
            return dayjs(date).format(formato)
          }
      ),
      createConcat: factory(
        'concat',
        [],
        () =>
          function (...words: string[]) {
            return words.join(' ')
          }
      ),
      createUppercase: factory(
        'uppercase',
        [],
        () =>
          function (text: string) {
            return text.toUpperCase()
          }
      ),
      createLowercase: factory(
        'lowercase',
        [],
        () =>
          function (text: string) {
            return text.toLowerCase()
          }
      ),
      createSubstring: factory(
        'substring',
        [],
        () =>
          function (text: string, start: number, end?: number) {
            return text.substring(start, end)
          }
      ),
    }
    const funcionesPermitidas = [
      'diffDays',
      'diffMonths',
      'diffYears',
      'today',
      'concat',
      'uppercase',
      'lowercase',
      'substring',
      'addDays',
      'subtractDays',
      'formatDate',
    ]
    try {
      const evaluador = create(allWithCustomFunctions)
      const node = evaluador.parse(expresion)
      // Recorre la expresión y valida que no sea de asignacion funciones y demas
      node.traverse(function (childNode) {
        if (childNode.type === 'AssignmentNode')
          throw new Error(
            `No se permiten asignaciones en la expresión: ${childNode}`
          )

        if (childNode.type === 'ConditionalNode')
          throw new Error(
            `No se permiten condicionales en la expresión: ${childNode}`
          )

        if (
          childNode.type === 'FunctionAssignmentNode' ||
          childNode.type === 'FunctionNode'
        ) {
          const nodoFuncion = childNode as FunctionNode
          if (!funcionesPermitidas.includes(nodoFuncion.fn.name))
            throw new Error(
              `No se permiten funciones en la expresión: ${childNode}`
            )
        }

        if (childNode.type === 'BlockNode')
          throw new Error(
            `No se permiten expresiones separadas por punto y coma en la expresión: ${childNode}`
          )

        if (childNode.type === 'RangeNode')
          throw new Error(
            `No se permiten rango de valores en la expresión: ${childNode}`
          )

        if (childNode.type === 'ArrayNode')
          throw new Error(
            `No se permiten array de valores en la expresión: ${childNode}`
          )

        if (childNode.type === 'ObjectNode')
          throw new Error(
            `No se permiten objetos en la expresión: ${childNode}`
          )

        if (childNode.type === 'AccessorNode')
          throw new Error(
            `No se permiten acceso a los objetos en la expresión: ${childNode}`
          )
      })
      return {
        valido: true,
        evaluador: node,
      }
    } catch (error) {
      return {
        valido: false,
        mensaje: error.message,
      }
    }
  }

  evaluarExpresion(expression: string, scope: any) {
    try {
      // Valida el scope de la expresion
      const { valido, mensaje } = this.validarScope(scope)
      if (!valido)
        return {
          valido: false,
          mensaje: mensaje,
          evaluacion: false,
        }

      // Valida la expresion si no tiene funciones o asignaciones
      const resultado = this.validarExpresion(expression)
      let valor
      // Evalua la expresion
      if (resultado.valido) valor = resultado?.evaluador?.evaluate(scope)
      else throw new Error(resultado.mensaje)

      return {
        valido: resultado.valido,
        evaluacion: valor,
      }
    } catch (error) {
      return {
        valido: false,
        mensaje: error.message,
        evaluacion: false,
      }
    }
  }

  evaluarSalidaDatos(salidasDatos: SalidaDatoDto[], contexto: ContextoDto) {
    const response: ContextoDto = {}

    const { valido, mensaje } = this.validarScope(contexto)
    if (!valido) throw new NotAcceptableException(mensaje)

    for (const salidaDato of salidasDatos) {
      for (const expresion of salidaDato.expresiones) {
        const res = this.validarExpresion(expresion.expresion)
        if (!res.valido) throw new NotAcceptableException(res.mensaje)

        if (res.evaluador?.evaluate(contexto)) {
          response[salidaDato.variable] = expresion.valor
        }
      }
    }

    if (!this.esSalidaDatosValida(salidasDatos, response)) {
      throw new NotAcceptableException(Messages.INVALID_OUTPUT_DATA)
    }

    return response
  }

  evaluarCompuertas(contexto: ContextoDto, compuertas: CompuertaDto[]) {
    const { valido, mensaje } = this.validarScope(contexto)
    if (!valido) throw new NotAcceptableException(mensaje)

    const compuerta = compuertas.find((compuerta) => {
      const res = this.validarExpresion(compuerta.expresion)
      if (!res.valido) throw new NotAcceptableException(res.mensaje)
      return res.evaluador?.evaluate(contexto)
    })

    if (!compuerta) {
      throw new NotAcceptableException(Messages.NOT_FOUND_COMPUERTA)
    }

    return compuerta
  }

  evaluarLista(configListaDto: ConfigListaDto, contextoExterno: ContextoDto) {
    const { lista, operacion, expresion, formateoLista } = configListaDto

    const res = this.validarExpresion(expresion)

    if (!res.valido)
      throw new NotAcceptableException(Messages.INVALID_EXPRESSION)

    switch (operacion) {
      case Operacion.FILTRAR: {
        const listaFiltrada = lista.filter((item: any) => {
          const contexto = {
            ...contextoExterno,
            ...item,
          }
          return res.evaluador?.evaluate(contexto)
        })

        return { total: listaFiltrada.length, filas: listaFiltrada }
      }
      case Operacion.BUSCAR: {
        const itemEncontrado = lista.find((item: any) => {
          const contexto = {
            ...contextoExterno,
            ...item,
          }
          return res.evaluador?.evaluate(contexto)
        })

        if (!itemEncontrado) {
          throw new NotFoundException(Messages.NOT_FOUND_OBJECT)
        }

        return itemEncontrado
      }
      case Operacion.FORMATEAR: {
        const listaFormateada = lista.map((item) => {
          for (const formato of formateoLista as FormateoListaDto[]) {
            const campoValor = item[formato.campo]
            const funcionTransformacion =
              funcionesTransformacion[formato.funcion]
            item[formato.campo] = funcionTransformacion(campoValor)
          }
          return item
        })
        return { total: listaFormateada.length, filas: listaFormateada }
      }
      default:
        throw new NotFoundException(Messages.NOT_FOUND_OPERATION_TYPE)
    }
  }

  tratarDatos(tratamientos: TratamientoDto[], contexto: ContextoDto) {
    const datosTratados = tratamientos.reduce(
      (acc, tratamiento) => {
        const { campo, funcion } = tratamiento
        const funcionTransformacion = funcionesTransformacion[funcion]
        acc[campo] = funcionTransformacion(contexto[campo])
        return acc
      },
      {} as Record<string, any>
    )

    return datosTratados
  }

  esSalidaDatosValida(salidasDatos: SalidaDatoDto[], response: ContextoDto) {
    const valoresSalidas = salidasDatos.map((salida) => {
      return Object.prototype.hasOwnProperty.call(response, salida.variable)
    })
    return valoresSalidas.every((existe) => existe)
  }

  evaluarRutas(rutas: RutaDto[], contexto: ContextoDto) {
    const { valido, mensaje } = this.validarScope(contexto)
    if (!valido) throw new NotAcceptableException(mensaje)

    const ruta = rutas.find((ruta) => {
      const res = this.validarExpresion(ruta.expresion)
      if (!res.valido) throw new NotAcceptableException(res.mensaje)
      return res.evaluador?.evaluate(contexto)
    })

    return ruta
  }

  validarExpresionesJson(obj: any) {
    if (Array.isArray(obj)) {
      // Si es un array, recorrer cada elemento
      obj.forEach((item) => this.validarExpresionesJson(item))
    } else if (typeof obj === 'object' && obj !== null) {
      // Si es un objeto, recorrer sus claves
      for (const [key, value] of Object.entries(obj)) {
        if (key === 'expresion') {
          const evaluacion = this.validarExpresion(value)
          if (!evaluacion.valido) {
            throw new PreconditionFailedException(Messages.INVALID_EXPRESSION)
          }
        }
        this.validarExpresionesJson(value) // Recursión
      }
    }
  }
}
