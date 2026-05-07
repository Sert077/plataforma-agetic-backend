import { EntityManager } from 'typeorm'
import 'reflect-metadata'

export function TransaccionOpcional(claseRepositorio) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value
    const paramTypes = Reflect.getMetadata(
      'design:paramtypes',
      target,
      propertyKey
    )
    let transaccionIndex
    paramTypes.forEach((type: any, index: number) => {
      if (type.name === EntityManager.name) {
        transaccionIndex = index
      }
    })
    if (!transaccionIndex) {
      throw new Error(
        `Debe existir un parámetro de tipo EntityManager en la funcion ${propertyKey}.`
      )
    }
    // Redefinimos la función original
    descriptor.value = async function (...args: any[]) {
      // Buscamos algun parametro de tipo IncomingMessage
      const param = args[transaccionIndex]
      if (!param && typeof param === 'undefined') {
        let repositorio
        for (const atributo of Object.keys(this)) {
          if (this[atributo] instanceof claseRepositorio) {
            repositorio = this[atributo]
            break
          }
        }
        if (!repositorio)
          throw new Error(
            `Debe existir un atributo de tipo ${claseRepositorio}.`
          )
        const op = async (transaccion: EntityManager) => {
          args[transaccionIndex] = transaccion
          return await originalMethod.apply(this, args)
        }

        return await repositorio.runTransaction(op)
      }
      // Llamamos a la función original
      const result = originalMethod.apply(this, args)
      return result
    }

    return descriptor
  }
}
