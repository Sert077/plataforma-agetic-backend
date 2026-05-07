import { FuncionesTransformacion } from '@/application/flujo/constant'
import dayjs from 'dayjs'

dayjs.locale('es')

export const funcionesTransformacion: Record<
  FuncionesTransformacion,
  (valor: any) => string
> = {
  // Numeros
  GENERAL: (valor: string | number): string => {
    return Number(valor).toFixed(2)
  },
  MILES: (valor: string | number): string => {
    const texto = new Intl.NumberFormat('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(valor))
    return texto
  },
  MONEDA: (valor: string | number): string => {
    return `Bs. ${Number(valor).toFixed(2)}`
  },
  PORCENTAJE: (valor: string | number): string => {
    return `${Number(valor)}%`
  },

  // Fechas
  ANO: (valor: string) => {
    return dayjs(valor).format('YYYY')
  },
  HORA: (valor: string) => {
    return dayjs(valor).format('HH:mm')
  },
  CORTO: (valor: string) => {
    return dayjs(valor).format('DD/MM/YYYY')
  },
  CORTO_HORA: (valor: string) => {
    return dayjs(valor).format('DD/MM/YYYY HH:mm')
  },
  MES_ANO: (valor: string) => {
    return dayjs(valor).format('MM/YYYY')
  },
  NOMBRE_MES: (valor: string) => {
    return dayjs(valor).format('MMMM')
  },
  LITERAL_CORTO: (valor: string) => {
    return dayjs(valor).format('DD [de] MMMM [de] YYYY')
  },
  LITERAL_CORTO_HORA: (valor: string) => {
    return dayjs(valor).format('DD [de] MMMM [de] YYYY HH:mm')
  },
}
