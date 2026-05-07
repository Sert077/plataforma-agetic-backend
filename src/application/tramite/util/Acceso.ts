import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { TramitePaso } from '../entity/tramite-paso.entity'
import { RolEnum } from '@/core/authorization/rol.enum'
import { NodoTipo } from '@/application/flujo/constant'
import { TramiteCertificacion } from '../entity/tramite-certificacion.entity'
import { TramiteCertificacionTipo } from '../constants'

/**
 * Determina si un usuario puede ver un paso específico de un trámite.
 *
 * @param {TramitePaso} tramitePaso - El paso del trámite que se está evaluando.
 * @param {UsuarioRol} usuarioRol - El rol del usuario que intenta acceder al paso.
 * @returns {boolean} - Retorna true si el usuario puede ver el paso, de lo contrario false.
 *
 * La función evalúa las siguientes condiciones:
 * - Un solicitante puede ver el paso si es de tipo CERTIFICADO.
 * - Un operador puede ver todos los pasos excepto los de tipo CERTIFICADO.
 * - Un usuario puede ver su propio paso si su ID coincide con el ID del usuario asociado al paso.
 */
export const funcAuxPuedeVerPaso = (
  tramiteCertificacion: TramiteCertificacion,
  tramitePaso: TramitePaso,
  usuarioRol: UsuarioRol
) => {
  const esTest = tramiteCertificacion.tipo === TramiteCertificacionTipo.TEST
  const esSolicitante = usuarioRol.rol.rol === RolEnum.SOLICITANTE
  const esOperador = usuarioRol.rol.rol === RolEnum.OPERADOR
  const esAdministradorUnidad =
    usuarioRol.rol.rol === RolEnum.ADMINISTRADOR_UNIDAD
  const esCertificado = tramitePaso.nodo.tipo === NodoTipo.CERTIFICADO
  const esMismoUsuario = tramitePaso.idUsuarioRol === usuarioRol.id
  if (esAdministradorUnidad && esCertificado && esTest) {
    return true
  }

  // El solicitante puede ver el certificado
  if (esSolicitante && esCertificado) {
    return true
  }
  // El operador puede ver todos los nodos excepto certificados
  if (esOperador && !esCertificado) {
    return true
  }
  // El usuario puede ver su propio paso
  return esMismoUsuario
}
