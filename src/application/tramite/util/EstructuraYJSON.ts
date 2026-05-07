import { validarFecha } from '@/common/utils/date'

export const armarEstructuraYJson = (schema) => {
  // Función para crear la estructura simplificada
  const createStructure = (schema) => {
    return schema.map((item) => {
      const { nombre, tipo } = item
      const campos = item.campos
      return {
        nombre,
        tipo,
        campos: campos ? createStructure(campos) : undefined, // Llamada recursiva para los campos
      }
    })
  }
  // Función para crear el JSON basado en la estructura
  const createJson = (schema) => {
    const result = {}
    schema.forEach((item) => {
      const { nombre, tipo } = item
      if (tipo === 'object') {
        result[nombre] = item?.campos ? createJson(item.campos) : {} // Llamada recursiva para objetos
      } else if (tipo === 'array') {
        result[nombre] = [item?.campos ? createJson(item.campos) : []] // Crear un array con un objeto
      } else if (tipo === 'string') {
        result[nombre] = null // Valor por defecto
      } else if (tipo === 'number') {
        result[nombre] = null // Valor por defecto
      } else if (tipo === 'date') {
        result[nombre] = null // Valor por defecto
      } else if (tipo === 'boolean') {
        result[nombre] = null // Valor por defecto
      }
    })
    return result
  }
  const estructuraRespuesta = Array.isArray(schema)
    ? createStructure(schema)
    : createStructure([schema])
  const jsonRespuesta = Array.isArray(schema)
    ? createJson(schema)
    : createJson([schema])
  return { estructura: estructuraRespuesta, json: jsonRespuesta }
}

export const validarBodyConStructura = (estructura, body) => {
  const errores: string[] = [] // Array para acumular errores

  // Función para validar un campo según su tipo
  const validarCampo = (campoEstructura, valorCampo, path) => {
    const { tipo, requerido } = campoEstructura
    // Verificar si el campo es requerido y está presente
    if (requerido && (valorCampo === undefined || valorCampo === null)) {
      errores.push(`El campo '${path}' es requerido y no está presente.`)
      return false // Campo requerido no presente
    }
    // Verificar el tipo de dato
    const tipoReal = Array.isArray(valorCampo)
      ? 'array'
      : validarFecha(valorCampo) && tipo === 'date'
        ? 'date'
        : typeof valorCampo
    if (tipoReal !== tipo) {
      errores.push(`El campo '${path}' debe ser de tipo '${tipo}'`)
      return false // Tipo no coincide
    }
    return true // Validación exitosa
  }

  // Función recursiva para validar la estructura
  const validarEstructura = (estructura, body, basePath) => {
    for (const campo of estructura) {
      const valorCampo = body[campo.nombre]
      const pathActual = basePath ? `${basePath}.${campo.nombre}` : campo.nombre
      // Validar el campo actual
      if (!validarCampo(campo, valorCampo, pathActual)) {
        // Si la validación del campo falla, se agrega un error
        continue
      }
      // Si el campo es un objeto, validar su estructura
      if (campo.tipo === 'object' && campo.campos.length > 0) {
        validarEstructura(campo.campos, valorCampo, pathActual) // Llamada recursiva para objetos
      }
      // Si el campo es un array, validar los elementos
      if (campo.tipo === 'array' && campo.campos.length > 0) {
        if (!Array.isArray(valorCampo)) {
          errores.push(`El campo '${pathActual}' debe ser un array.`)
        } else {
          for (let i = 0; i < valorCampo.length; i++) {
            validarEstructura(
              campo.campos,
              valorCampo[i],
              `${pathActual}[${i}]`
            ) // Validar cada elemento del array
          }
        }
      }
    }
  }

  validarEstructura(estructura, body, '') // Iniciar la validación

  return errores // Retornar los errores encontrados
}

export const validarEstructuraRectificacion = (
  original: any,
  comparado: any,
  path = ''
): string[] => {
  const errores: string[] = []

  if (typeof original !== typeof comparado) {
    errores.push(`Tipo diferente en ${path || 'raíz'}`)
    return errores
  }

  if (Array.isArray(original)) {
    if (!Array.isArray(comparado)) {
      errores.push(`Se esperaba un array en ${path}`)
      return errores
    }

    // Longitud del array debe ser igual
    if (original.length !== comparado.length) {
      errores.push(
        `Tamaño diferente del array en ${path}: se esperaba ${original.length}, pero se recibió ${comparado.length}`
      )
      return errores
    }

    for (let i = 0; i < original.length; i++) {
      errores.push(
        ...validarEstructuraRectificacion(
          original[i],
          comparado[i],
          `${path}[${i}]`
        )
      )
    }
  } else if (typeof original === 'object' && original !== null) {
    const clavesOriginal = Object.keys(original)
    const clavesComparado = Object.keys(comparado)

    const clavesFaltantes = clavesOriginal.filter(
      (k) => !clavesComparado.includes(k)
    )
    const clavesExtras = clavesComparado.filter(
      (k) => !clavesOriginal.includes(k)
    )

    if (clavesFaltantes.length > 0)
      errores.push(`Faltan claves en ${path}: ${clavesFaltantes.join(', ')}`)

    if (clavesExtras.length > 0)
      errores.push(`Claves adicionales en ${path}: ${clavesExtras.join(', ')}`)

    for (const clave of clavesOriginal) {
      errores.push(
        ...validarEstructuraRectificacion(
          original[clave],
          comparado[clave],
          path ? `${path}.${clave}` : clave
        )
      )
    }
  } else {
    // Solo comparar tipos
    if (typeof original !== typeof comparado) {
      errores.push(
        `Tipo de dato diferente en ${path}: se esperaba ${typeof original}`
      )
    }
  }

  return errores
}
