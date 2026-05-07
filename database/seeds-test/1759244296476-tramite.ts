import { CatalogoTramite } from '@/application/tramite/entity/catalogo-tramite.entity'
import { Tramite } from '@/application/tramite/entity/tramite.entity'
import { USUARIO_SISTEMA } from '@/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class Tramite1759244296476 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        slugTramite: 'constancia-de-registro-en-ciudadania-digital',
        nombre: 'Constancia de Registro en Ciudadanía Digital',
        sigla: 'CRCD',
        descripcion:
          'Certificado que acredita el registro de la persona en la Ciudadanía Digital',
        idEntidad: 416,
        idTramite: 8,
        tramite: {
          id: '4f3a0502-54eb-4e7e-81aa-23990bc8eff3',
          idEntidad: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
          esHomologado: false,
        },
      },
    ]

    for (const item of items) {
      const catalogoTramite = new CatalogoTramite({
        slugTramite: item.slugTramite,
        nombre: item.nombre,
        sigla: item.sigla,
        descripcion: item.descripcion,
        idEntidad: item.idEntidad,
        idTramite: item.idTramite,
        estado: 'SINCRONIZADO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
      const catalogoTramiteResult =
        await queryRunner.manager.save(catalogoTramite)
      const tramite = new Tramite({
        id: item.tramite.id,
        nombre: item.nombre,
        descripcion: item.descripcion,
        sigla: item.sigla,
        esHomologado: item.tramite.esHomologado,
        idEntidad: item.tramite.idEntidad,
        idCatalogoTramite: catalogoTramiteResult.id,
        estado: 'INACTIVO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(tramite)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
