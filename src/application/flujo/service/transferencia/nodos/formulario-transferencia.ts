import { CredencialService } from '@/application/entidad/service/credencial.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import {
  RecursoDto,
  Referencias,
} from '@/application/flujo/dto/tranferencia.dto'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { mapearCredencial } from '@/application/flujo/mapper/credencial.mapper'
import { Injectable } from '@nestjs/common'
import { NodoTransferencia } from '../../interfaces/nodo-transferencia.interface'
import { NodoDto } from '@/application/flujo/dto/nodo.dto'
import { obtenerIdsImagenes } from '../utils/objeto-formulario'
import { ArchivoService } from '@/application/entidad/service/archivo.service'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { TipoCampo, TipoPeticionEnum } from '@/application/entidad/constants'

@Injectable()
export class FormularioTransferencia implements NodoTransferencia {
  constructor(
    private readonly formularioService: FormularioService,
    private readonly peticionService: PeticionService,
    private readonly credencialService: CredencialService,
    private readonly archivoService: ArchivoService,
    private readonly grupoService: GrupoService
  ) {}

  async obtenerRecursos(nodo: Nodo, idEntidad: string): Promise<RecursoDto[]> {
    const recursos: RecursoDto[] = []

    if (!nodo.idRecurso) {
      return recursos
    }

    const { contenedor, servicios, ...rest } =
      await this.formularioService.obtenerFormularioPorId(nodo.idRecurso)

    recursos.push({
      tabla: 'formularios',
      datos: { ...rest, contenedor },
    })

    // Transferencia de peticiones
    const idsPeticiones = servicios ?? []

    for (const idPeticion of idsPeticiones) {
      const peticion = await this.peticionService.obtenerPorId(idPeticion)

      recursos.push({
        tabla: 'peticiones',
        datos: peticion,
      })

      const encabezadosDinamicos = peticion.encabezados.filter(
        (encabezado) => encabezado.dinamico
      )

      for (const encabezado of encabezadosDinamicos) {
        const idCredencial = encabezado.valor
        const credencial =
          await this.credencialService.obtenerCredencialPorId(idCredencial)

        recursos.push({
          tabla: 'credenciales',
          datos: mapearCredencial(credencial),
        })
      }

      // Credenciales IOP v2, llaves de publicador y consumidor
      if (peticion.tipo === TipoPeticionEnum.CIFRADO) {
        const { prod, test } = peticion.configuracion.iop
        const credencialesIopV2 = [
          prod.token,
          prod.llavePublicaPublicador,
          prod.llavePrivadaConsumidor,
          test.token,
          test.llavePublicaPublicador,
          test.llavePrivadaConsumidor,
        ]

        for (const credencialId of credencialesIopV2) {
          const credencial =
            await this.credencialService.obtenerCredencialPorId(credencialId)

          recursos.push({
            tabla: 'credenciales',
            datos: mapearCredencial(credencial),
          })
        }
      }
    }

    // Transferencia de grupos
    for (const asignacionPermiso of nodo.asignacionesPermisos) {
      const idGrupo = asignacionPermiso.idGrupo
      const grupo = await this.grupoService.buscarPorId(idGrupo)

      recursos.push({
        tabla: 'grupos',
        datos: grupo,
      })
    }

    // Transferencia de imagenes
    const componentesCuerpo = contenedor.cuerpo.componentes
    const idsImagenes = obtenerIdsImagenes(componentesCuerpo, TipoCampo.IMAGEN)

    for (const idImagen of idsImagenes) {
      const imagen = await this.archivoService.obtener(idImagen, idEntidad)
      recursos.push({
        tabla: 'imagenes',
        datos: imagen,
      })
    }

    //Transferencia de logos
    const idsLogos = obtenerIdsImagenes(componentesCuerpo, TipoCampo.LOGO)

    const existeAlMenosUnLogo = idsLogos.length > 0

    if (existeAlMenosUnLogo) {
      recursos.push({
        tabla: 'logos',
        datos: {
          id: idsLogos[0],
        },
      })
    }

    return recursos
  }

  actualizarReferencias(nodo: NodoDto, referencias: Referencias): NodoDto {
    return {
      ...nodo,
      idRecurso: referencias[nodo.idRecurso!],
    }
  }
}
