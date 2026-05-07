import { MigrationInterface, QueryRunner } from 'typeorm'

export class Verificacion1755881126503 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Para verificación de certificados por qr
    await queryRunner.query(`
			INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', '*', '/certificado', 'read', 'frontend', NULL, NULL, NULL);`)

    // Para verificación de certificados
    await queryRunner.query(`
			INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', '*', '/verificacion', 'read', 'frontend', NULL, NULL, NULL);`)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
