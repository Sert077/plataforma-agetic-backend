import { CierreEstado, EntidadEstado } from '@/application/entidad/constants'
import { Cierre, Entidad } from '@/application/entidad/entity'
import { USUARIO_SISTEMA } from '@/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class Entidad1759241584973 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const entidades = [
      {
        id: '7c7f60b2-8636-4aea-a9eb-4588dfe51f05',
        nombre:
          'Agencia de Gobierno Electrónico y Tecnologías de Información y Comunicación',
        sigla: 'AGETIC',
        logo: 'archivos/AGETIC.png',
        idEntidadGobBo: 416,
      },
      {
        id: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
        nombre: 'Unidad de Producción y Actualización Tecnológica',
        sigla: 'UPAT',
        idEntidadGobBo: undefined,
      },
    ]

    const cierres = [
      {
        id: '8d62859c-ce62-44ec-a137-d31297b23132',
        profundidad: 0,
        idAncestro: undefined,
        idDescendiente: '7c7f60b2-8636-4aea-a9eb-4588dfe51f05',
        idRaiz: '7c7f60b2-8636-4aea-a9eb-4588dfe51f05',
      },
      {
        id: 'e1469dec-21e6-4fff-9816-f360f1dd361f',
        profundidad: 1,
        idAncestro: '7c7f60b2-8636-4aea-a9eb-4588dfe51f05',
        idDescendiente: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
        idRaiz: '7c7f60b2-8636-4aea-a9eb-4588dfe51f05',
      },
    ]

    for (const item of entidades) {
      const entidad = new Entidad({
        id: item.id,
        nombre: item.nombre,
        sigla: item.sigla,
        idEntidadGobBo: item.idEntidadGobBo,
        estado: EntidadEstado.ACTIVO,
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
      await queryRunner.manager.save(entidad)
    }
    for (const item of cierres) {
      const cierre = new Cierre({
        id: item.id,
        profundidad: item.profundidad,
        idAncestro: item.idAncestro,
        idDescendiente: item.idDescendiente,
        idRaiz: item.idRaiz,
        estado: CierreEstado.ACTIVO,
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })

      await queryRunner.manager.save(cierre)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
