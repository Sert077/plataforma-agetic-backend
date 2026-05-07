import { RolEnum } from '@/core/authorization/rol.enum'
import { Rol } from '@/core/authorization/entity/rol.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { USUARIO_SISTEMA } from '@/common/constants'

export class rol1611498173795 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        id: '56229ea3-e3b1-43a4-bd84-d44306c6855f',
        rol: RolEnum.ADMINISTRADOR,
        nombre: 'Administrador',
        descripcion:
          'Responsable de la gestión de usuarios administradores de plataforma.',
        idSuperior: '',
      },
      {
        id: '22229ea3-e3b1-43a4-bd84-d44306c6855f',
        rol: RolEnum.ADMINISTRADOR_PLATAFORMA,
        nombre: 'Administrador Plataforma',
        descripcion:
          'Responsable de la gestión y supervisión general de la plataforma.',
        idSuperior: '56229ea3-e3b1-43a4-bd84-d44306c6855f',
      },
      {
        id: '991972bb-c7d8-4aae-a0cc-aa64a6b3d16f',
        rol: RolEnum.ADMINISTRADOR_ENTIDAD,
        nombre: 'Administrador Entidad',
        descripcion:
          'Responsable de la gestión y supervisión general de una entidad.',
        idSuperior: '22229ea3-e3b1-43a4-bd84-d44306c6855f',
      },
      {
        id: '766145ae-9334-4bcc-aefb-1a2ee8762cba',
        rol: RolEnum.ADMINISTRADOR_UNIDAD,
        nombre: 'Administrador Unidad',
        descripcion:
          'Responsable de la gestión y supervisión general de una unidad',
        idSuperior: '991972bb-c7d8-4aae-a0cc-aa64a6b3d16f',
      },
      {
        id: 'fad408f5-bb84-4079-aac9-7a5eb86ef102',
        rol: RolEnum.OPERADOR,
        nombre: 'Operador',
        descripcion: 'Responsable de realizar acciones dentro de la entidad',
        idSuperior: '766145ae-9334-4bcc-aefb-1a2ee8762cba',
      },
      {
        id: 'c0353fea-3bb4-4eca-9719-b34a2a41fa2f',
        rol: RolEnum.SUPERVISOR,
        nombre: 'Supervisor',
        descripcion: 'Individuo encargado de realizar resignaciones',
        idSuperior: '766145ae-9334-4bcc-aefb-1a2ee8762cba',
      },
      {
        id: '154d25f3-f4c4-49f5-a905-0423db37a3ab',
        rol: RolEnum.SOLICITANTE,
        nombre: 'Solicitante',
        descripcion: 'Individuo que realiza la solicitud de algun trámite',
        idSuperior: '',
      },
    ]
    const roles = items.map((item) => {
      return new Rol({
        id: item.id,
        rol: item.rol,
        nombre: item.nombre,
        idSuperior: item.idSuperior,
        descripcion: item.descripcion,
        estado: 'ACTIVO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(roles)
  }

  /* eslint-disable */
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
