export enum VaultEnum {
  OTPSSH = 'otpSSH.vault',
  CERTIFICADO = 'certificado.vault',
  GET_TOKEN = 'token.vault',
  VAULT_AGENT = 'agent.vault',
}

export enum SecretoEnum {
  CREAR = 'secreto-vault.crear',
  ACTUALIZAR = 'secreto-vault.actualizar',
  OBTENER = 'secreto-vault.buscar',
  ELIMINAR = 'secreto-vault.eliminar',
  AGREGAR = 'secreto-vault.agregar',
  OBTENER_CAMPO = 'secreto-vault.obtener-campo',
}

export enum MotorSecretosEnum {
  CREAR = 'motorSecretos-vault.crear',
  OBTENER = 'motorSecretos-vault.buscar',
}

export enum CifradoEnum {
  CREAR_CLAVE_CIFRADO = 'cifrado-vault.crearClaveCifrado',
  ENCRIPTAR = 'cifrado-vault.encriptar',
  DESENCRIPTAR = 'cifrado-vault.desencriptar',
  ROTAR_CLAVE_DATOS_MANUAL = 'cifrado-vault.rotarClaveDatosManual',
  REEMPAQUETAR_DATOS = 'cifrado-vault.reempaquetarDatos',
  OBTENER_CONFIG_CLAVE_CIFRADO = 'cifrado-vault.obtenerConfigClaveCifrado',
  GENERAR_CLAVE_DATOS = 'cifrado-vault.generarClaveDatos',
  CONFIGURACION_CLAVE = 'cifrado-vault.configuracionClave',
}

export enum PoliticaEnum {
  CREAR_POLITICA = 'politica-vault.crearPolitica',
  OBTENER_POLITICAS = 'politica-vault.obtenerPoliticas',
  OBTENER_POLITICA = 'politica-vault.obtenerPolitica',
  ELIMINAR_POLITICA = 'politica-vault.eliminarPolitica',
}

export enum SecretoEntidadEnum {
  CREAR = 'secreto-entidad-vault.crear',
  OBTENER = 'secreto-entidad-vault.buscar',
  ENCRIPTAR = 'cifrado-entidad-vault.encriptar',
  DESENCRIPTAR = 'cifrado-entidad-vault.desencriptar',
}
