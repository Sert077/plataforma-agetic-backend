/* eslint-disable */

export const patrones: Record<string, { value: RegExp; message: string }> = {
  texto: {
    value: /^[a-zA-ZÑñÁáÉéÍíÓóÚúÜü ]+$/,
    message: 'Debe contener solo texto',
  },
  alfanumerico: {
    value: /^[^<>]+$/,
    message: 'No se permiten caracteres < y >',
  },
  email: {
    value: /^[\w\.-]+@[a-zA-Z\d\.-]+\.[a-zA-Z]{2,}$/,
    message: 'Email inválido',
  },
  enlace: {
    value:
      /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w\.-]*)*(\?[\w\.-]+=[\w\.-]+(&[\w\.-]+=[\w\.-]+)*)?\/?$/,
    message: 'URL inválida',
  },
  nroDocumento: {
    value: /^([0-9]{4,10})(?:(-[A-Za-z0-9]{2}){0,1})$/,
    message: 'Numero de carnet inválido',
  },
}

export const obtenerPatronPorNombre = (patron?: string) => {
  if (!patron) return
  return patrones?.[patron]
}
