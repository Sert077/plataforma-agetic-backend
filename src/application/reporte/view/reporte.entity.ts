import { ViewEntity, ViewColumn } from 'typeorm'
import dotenv from 'dotenv'
dotenv.config()

@ViewEntity({
  materialized: true,
  name: 'reportes',
  schema: process.env.DB_SCHEMA_TRAMITE,
  expression: `select
	tc.codigo as codigo_tramite_certificacion,
	tc.id as id_tramite_certificacion,
	tc.id_usuario_solicitante as id_solicitante,
	concat(ps.nombres,' ',ps.primer_apellido,' ',ps.segundo_apellido) as nombre_solicitante,
	t.id as id_tramite,
	t.nombre as nombre_tramite,
	ee.id as id_entidad,
	ee.nombre as nombre_entidad,
	eu.id as id_unidad,
	eu.nombre as nombre_unidad,
	ea.id as id_agencia,
	ea.nombre as nombre_agencia,
	uo_tpo.id as id_usuario_paso,
	concat(po_tpo.nombres,' ',po_tpo.primer_apellido,' ',po_tpo.segundo_apellido) as nombre_usuario_paso,
	ur_tpo_e.id as id_agencia_atencion,
	ur_tpo_e.nombre as nombre_agencia_atencion,
	tpo.estado_bandeja as estado_bandeja_paso,
	tpo.estado_editable as estado_editable_paso,
	tpo.fecha_inicio_atencion as fecha_inicio_atencion,
	tpo.fecha_conclusion_atencion as fecha_conclusion_atencion,
	coalesce(g.es_solicitante, false) as es_solicitante_usuario_paso,
	tc._estado as estado_general,
	tc._fecha_creacion as fecha_creacion,
	tc.fecha_conclusion as fecha_conclusion,
	f.tipo as tipo_gestion,
	(tc.id_tramite_paso_actual = tpo.id) as es_paso_actual,
	mn.tipo as tipo_paso,
	now() as fecha_refresco
	from
		tramites.tramite_certificaciones tc
	left join usuarios.usuarios us on
		tc.id_usuario_solicitante = us.id
	left join usuarios.personas ps on
		ps.id = us.id_persona
	left join tramites.tramites t on
		tc.id_tramite = t.id
	left join entidades.entidades eu on
		eu.id = t.id_entidad
		and exists (
			select 1
			from entidades.cierres ce
			where
				ce.id_descendiente = eu.id
				and ce.profundidad = 1
		)
	left join entidades.cierres ce on
		ce.id_descendiente = eu.id
		and profundidad = 1
	left join entidades.entidades ee on
		ee.id = id_ancestro
	left join entidades.entidades ea on
		tc.id_entidad_actual = ea.id
		and exists (
			select 1
			from entidades.cierres c
			where
				c.id_descendiente = ea.id
				and c.profundidad >= 1
		)
	left join tramites.tramite_pasos tpo on
		tpo.id_tramite_certificacion = tc.id
	left join motor.nodos mn on
		tpo.id_nodo = mn.id
	left join usuarios.usuarios_roles ur_tpo on
		ur_tpo.id = tpo.id_usuario_rol
	left join usuarios.usuarios uo_tpo on
		ur_tpo.id_usuario = uo_tpo.id
left join entidades.entidades  ur_tpo_e on
		ur_tpo_e.id = ur_tpo.id_entidad 
	left join usuarios.personas po_tpo on
		po_tpo.id = uo_tpo.id_persona
	left join usuarios.grupos g on
		g.id = tpo.id_grupo
	left join motor.flujos f on
		f.id = tc.id_flujo 
	where tpo._estado = 'ACTIVO' and tc._estado != 'INACTIVO'`,
})
export class ReporteView {
  @ViewColumn({ name: 'id_tramite_certificacion' })
  idTramiteCertificacion: string

  @ViewColumn({ name: 'codigo_tramite_certificacion' })
  codigoTramiteCertificacion: string

  @ViewColumn({ name: 'id_solicitante' })
  idSolicitante: string

  @ViewColumn({ name: 'nombre_solicitante' })
  nombreSolicitante: string

  @ViewColumn({ name: 'id_tramite' })
  idTramite: string

  @ViewColumn({ name: 'nombre_tramite' })
  nombreTramite: string

  @ViewColumn({ name: 'id_entidad' })
  idEntidad: string

  @ViewColumn({ name: 'nombre_entidad' })
  nombreEntidad: string

  @ViewColumn({ name: 'id_unidad' })
  idUnidad: string

  @ViewColumn({ name: 'nombre_unidad' })
  nombreUnidad: string

  @ViewColumn({ name: 'id_agencia' })
  idAgencia: string

  @ViewColumn({ name: 'nombre_agencia' })
  nombreAgencia: string

  @ViewColumn({ name: 'id_usuario_paso' })
  idUsuarioPaso: string

  @ViewColumn({ name: 'nombre_usuario_paso' })
  nombreUsuarioPaso: string

  @ViewColumn({ name: 'id_agencia_atencion' })
  idAgenciaAtencion: string

  @ViewColumn({ name: 'nombre_agencia_atencion' })
  nombreAgenciaAtencion: string

  @ViewColumn({ name: 'es_solicitante_usuario_paso' })
  esSolicitanteUsuarioPaso: boolean

  @ViewColumn({ name: 'fecha_inicio_atencion' })
  fechaInicioAtencion: string

  @ViewColumn({ name: 'fecha_conclusion_atencion' })
  fechaConclusionAtencion: string

  @ViewColumn({ name: 'estado_bandeja_paso' })
  estadoBandejaPaso: string

  @ViewColumn({ name: 'estado_editable_paso' })
  estadoEditablePaso: string

  @ViewColumn({ name: 'estado_general' })
  estadoGeneral: string

  @ViewColumn({ name: 'fecha_creacion' })
  fechaCreacion: string

  @ViewColumn({ name: 'fecha_conclusion' })
  fechaConclusion: string

  @ViewColumn({ name: 'tipo_gestion' })
  tipoGestion: string

  @ViewColumn({ name: 'es_paso_actual' })
  esPasoActual: boolean

  @ViewColumn({ name: 'tipo_paso' })
  tipoPaso: string

  @ViewColumn({ name: 'fecha_refresco' })
  fechaRefresco: string
}
