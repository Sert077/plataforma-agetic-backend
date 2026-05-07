export function obtenerCondicionEntidad(
  esUnidadCertificadora: boolean
): string {
  return esUnidadCertificadora
    ? '(tramiteEntidad.entidad.id = :idEntidad OR (tramiteEntidad.entidad.id IS NULL AND tramiteCertificacion.idEntidadActual = :idEntidad))'
    : 'tramiteEntidad.entidad.id = :idEntidad'
}
