import { MigrationInterface, QueryRunner } from 'typeorm'

export class Rectificacion1755005466302 implements MigrationInterface {
  name = 'Rectificacion1755005466302'

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('tramites.tramite_certificaciones')
    const checkConstraint = table?.checks.find((chk) =>
      chk.expression?.includes('_estado')
    )

    if (checkConstraint) {
      await queryRunner.query(
        `ALTER TABLE "tramites"."tramite_certificaciones" DROP CONSTRAINT "${checkConstraint.name}";`
      )
    }
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_certificaciones" ADD CONSTRAINT "CHK_estado_certificacion" CHECK (_estado IN ('ACTIVO','INACTIVO','BORRADOR','RECHAZADO','ANULADO','OBSERVADO','FINALIZADO'))`
    )

    //  Rectificación
    await queryRunner.query(
      `ALTER TABLE "motor"."flujos" ADD COLUMN "rectificacion" boolean NOT NULL DEFAULT false`
    )
    await queryRunner.query(
      `COMMENT ON COLUMN "motor"."flujos"."rectificacion" IS 'índica si el flujo es rectificacion del tramite'`
    )
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_certificaciones" ADD COLUMN "id_tramite_rectificacion" uuid NULL`
    )
    await queryRunner.query(
      `COMMENT ON COLUMN "tramites"."tramite_certificaciones"."id_tramite_rectificacion" IS 'id del tramite rectificacion'`
    )
    await queryRunner.query(
      `ALTER TABLE "tramites"."tramite_certificaciones" ADD CONSTRAINT "FK_tramite_rectificacion" FOREIGN KEY ("id_tramite_rectificacion") REFERENCES "tramites"."tramite_certificaciones"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    )

    await queryRunner.query(`
      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/flujos/:idFlujo/ultima-version/:idTramite', 'GET', 'backend', NULL, NULL, NULL);

      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'ADMINISTRADOR UNIDAD', '/api/tramites/:idTramite/flujos/:idFlujo', 'GET', 'backend', NULL, NULL, NULL);

      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'SOLICITANTE', '/api/tramites-certificaciones/:idTramiteCertificacion/anular', 'POST', 'backend', NULL, NULL, NULL);
      
      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'SUPERVISOR', '/api/tramite-pasos/:idTramitePaso/motivo-anulacion', 'GET', 'backend', NULL, NULL, NULL);

      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'SOLICITANTE', '/api/tramite-pasos/:idTramitePaso/motivo-anulacion', 'GET', 'backend', NULL, NULL, NULL);
      
      INSERT INTO usuarios.casbin_rule
      (id, ptype, v0, v1, v2, v3, v4, v5, v6)
      VALUES(DEFAULT, 'p', 'OPERADOR', '/api/tramite-pasos/:idTramitePaso/motivo-anulacion', 'GET', 'backend', NULL, NULL, NULL);`)
  }

  //   eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
