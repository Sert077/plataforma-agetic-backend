import { MigrationInterface, QueryRunner } from 'typeorm'
import { USUARIO_SISTEMA } from '@/common/constants'

export class Firmas1752161050229 implements MigrationInterface {
  name = 'Firmas1752161050229'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        INSERT INTO usuarios.modulos 
        (id, id_modulo, nombre, url, label, propiedades, _usuario_creacion ,_fecha_creacion, _estado, _transaccion)
        VALUES (
          DEFAULT,
          17,
          'para-firma',
          '/admin/para-firma',
          'Para firma',
          '{
              "icono": "ic:baseline-fingerprint",
              "descripcion": "Bandeja para firmar certificados",
              "orden": 8
          }',
          '${USUARIO_SISTEMA}',
          DEFAULT,
          'ACTIVO',
          'SEEDS'
        );`)

    await queryRunner.query(`
        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'OPERADOR', '/api/tramites-certificaciones/firmar', 'GET', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'OPERADOR', '/api/tramites-certificaciones/reclamar-certificados', 'PATCH', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'OPERADOR', '/api/tramites-certificaciones/firmar/certificados-pdf/:idTramiteCertificacion', 'POST', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'OPERADOR', '/api/tramites-certificaciones/firmar/certificados-pdf', 'POST', 'backend', NULL, NULL, NULL);

        INSERT INTO usuarios.casbin_rule
        (id, ptype, v0, v1, v2, v3, v4, v5, v6)
        VALUES(DEFAULT, 'p', 'OPERADOR', '/admin/para-firma', 'read|create|update', 'frontend', NULL, NULL, NULL);`)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
