import { TipoVersion } from '../constant'

export const obtenerNuevaVersion = (
  versionMayor: number,
  versionMenor: number,
  tipoVersion: TipoVersion
): [mayor: number, menor: number] => {
  const esVersionamientoMayor = tipoVersion === TipoVersion.MAYOR

  const MAYOR = esVersionamientoMayor ? Number(versionMayor) + 1 : versionMayor

  const MENOR = esVersionamientoMayor ? 0 : Number(versionMenor) + 1

  return [MAYOR, MENOR]
}
