import { USUARIO_SISTEMA } from '@/common/constants'
import { Grupo } from '@/core/usuario/entity/grupo.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class Grupo1759338761098 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        id: 'cc1f0c50-d8bb-4ceb-8d28-2286384b7e69',
        nombre: 'SOLICITANTE',
        descripcion: 'Grupo especifico para solicitantes',
        idEntidad: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
        esSolicitante: true,
      },
    ]

    for (const item of items) {
      const grupo = new Grupo({
        id: item.id,
        nombre: item.nombre,
        descripcion: item.descripcion,
        idEntidad: item.idEntidad,
        esSolicitante: item.esSolicitante,
        estado: 'PUBLICADO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(grupo)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
