import { USUARIO_SISTEMA } from '@/common/constants'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import dotenv from 'dotenv'

dotenv.config()

export class UsuarioRolEntidad1759249888801 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        rol: '56229ea3-e3b1-43a4-bd84-d44306c6855f',
        usuario: '7de306fd-2219-4631-a23b-0c890d734d68',
        entidad: undefined,
      },
      {
        rol: '22229ea3-e3b1-43a4-bd84-d44306c6855f',
        usuario: '0445fbf9-80af-41db-ad15-805b78520e41',
        entidad: undefined,
      },
      {
        rol: '991972bb-c7d8-4aae-a0cc-aa64a6b3d16f',
        usuario: 'fb6530a5-4d81-483d-a305-77ba5b2e0832',
        entidad: '7c7f60b2-8636-4aea-a9eb-4588dfe51f05',
      },
      {
        rol: '766145ae-9334-4bcc-aefb-1a2ee8762cba',
        usuario: '8ed8c951-401e-4df3-8eb6-81528643d061',
        entidad: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
      },
      {
        rol: 'fad408f5-bb84-4079-aac9-7a5eb86ef102',
        usuario: '8ed8c951-401e-4df3-8eb6-81528643d061',
        entidad: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
      },
      {
        rol: 'c0353fea-3bb4-4eca-9719-b34a2a41fa2f',
        usuario: '8ed8c951-401e-4df3-8eb6-81528643d061',
        entidad: 'f1b0c0af-34a5-439d-901e-e825ec3b9d5b',
      },
      {
        rol: '154d25f3-f4c4-49f5-a905-0423db37a3ab',
        usuario: '8ed8c951-401e-4df3-8eb6-81528643d061',
        entidad: undefined,
      },
    ]

    const usuariosRoles = items.map((item) => {
      return new UsuarioRol({
        idRol: item.rol,
        idUsuario: item.usuario,
        idEntidad: item.entidad,
        estado: 'ACTIVO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(usuariosRoles)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
