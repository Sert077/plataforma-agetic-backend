import { meses } from '../constant'

export function formatearDuracion(segundos: number): string {
  const días = Math.floor(segundos / 86400)
  const horas = Math.floor((segundos % 86400) / 3600)
  const minutos = Math.floor((segundos % 3600) / 60)
  const segs = Math.floor(segundos % 60)

  if (días > 0) {
    const díasDec = (segundos / 86400).toFixed(1)
    return `${díasDec} día${díasDec !== '1.0' ? 's' : ''}`
  }
  if (horas > 0) {
    const horasDec = (segundos / 3600).toFixed(1)
    return `${horasDec} hora${horasDec !== '1.0' ? 's' : ''}`
  }
  if (minutos > 0) {
    const minutosDec = (segundos / 60).toFixed(1)
    return `${minutosDec} minuto${minutosDec !== '1.0' ? 's' : ''}`
  }
  return `${segs} segundo${segs !== 1 ? 's' : ''}`
}

export function promedioSuma(
  datos: any[],
  campo: string,
  valorPromedio?: number,
  decimales: number = 2
): number {
  const suma = datos.reduce((t, r) => Number(t) + Number(r[campo]), 0)

  const resultado = valorPromedio ? suma / valorPromedio : suma

  return Number(resultado.toFixed(decimales))
}

export function formatearMes(mesIso: string) {
  const [anio, mes] = mesIso.split('-')
  return `${meses[parseInt(mes) - 1]} ${anio}`
}
