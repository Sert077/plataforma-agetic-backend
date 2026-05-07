import { TipoComponente } from '@/application/entidad/constants'
import { CampoDto, FormularioEstructuraDto } from '@/application/entidad/dtos'
import { DataIntegrity } from './integridad-datos'
import { IntegridadFormDetalleType } from '@/application/tramite/service/mapper/types/entradaNodos'
import { tieneValor } from '@/common/utils/mapper'

export const componentesConIntegridad = [
  TipoComponente.SECCION,
  TipoComponente.OBJETO,
  TipoComponente.TEXTO_ENRIQUECIDO,
]

export function generarEstructuraIntegridadDatos(
  formulario: FormularioEstructuraDto,
  datosForm: any
) {
  const resultado: Record<string, IntegridadFormDetalleType> = {}

  function procesarComponentes(componentes) {
    for (const componente of componentes) {
      if (!componentesConIntegridad.includes(componente.tipo)) continue

      if (componente.tipo === TipoComponente.SECCION) {
        if (componente.multiple) continue
        procesarComponentes(componente.componentes)
      } else {
        const campos = componente.estructura as CampoDto[]
        const datosObjeto = datosForm[componente.nombre]

        const camposDeshabilitados = campos
          .filter((c) => c.deshabilitado)
          .map((c) => {
            if (!tieneValor(datosObjeto[c.nombre]) && c.valorDefecto) {
              datosObjeto[c.nombre] = c.valorDefecto
            }
            return c.nombre
          })

        if (camposDeshabilitados.length > 0) {
          const hash = DataIntegrity.generarHash(
            datosObjeto,
            camposDeshabilitados
          )

          resultado[componente.nombre] = {
            componente: componente.componente,
            tipo: componente.tipo,
            camposDeshabilitados,
            hash,
          }
        }
      }
    }
  }

  procesarComponentes(formulario.cuerpo.componentes)

  return resultado
}
