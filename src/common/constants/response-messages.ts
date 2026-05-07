// response messages

export enum Messages {
  // Excepciones genéricas
  EXCEPTION_BAD_REQUEST = 'La solicitud no se puede completar debido a errores de validación.',
  EXCEPTION_UNAUTHORIZED = 'Usuario no autorizado.',
  EXCEPTION_FORBIDDEN = 'No tienes permiso para realizar la acción sobre el recurso solicitado.',
  EXCEPTION_NOT_FOUND = 'Recurso no encontrado.',
  EXCEPTION_CONEXION_MISMO_NODO = 'No se puede conectar consigo mismo.',
  EXCEPTION_PRECONDITION_FAILED = 'La solicitud no cumple con una condición previa.',
  EXCEPTION_DEFAULT = 'Ocurrió un error desconocido.',
  EXCEPTION_REFRESH_TOKEN_NOT_FOUND = 'Sesión finalizada.',
  EXCEPTION_REFRESH_TOKEN_EXPIRED = 'Sesión expirada por inactividad.',
  EXCEPTION_INTERNAL_SERVER_ERROR = 'Ocurrió un error interno.',
  EXCEPTION_OWN_ACCOUNT_ACTION = 'No tienes permiso para realizar esta acción en tu propia cuenta.',
  EXCEPTION_INVALID_TYPE = 'Tipo no válido.',
  EXCEPTION_INVALID_CATEGORY = 'Categoria no válida.',

  // Mensajes de éxito genéricos
  SUCCESS_DEFAULT = '¡Tarea completada con éxito!',
  SUCCESS_LIST = 'Registros obtenidos con éxito.',
  SUCCESS_CREATE = 'Registro creado con éxito.',
  SUCCESS_UPDATE = 'Registro actualizado con éxito.',
  SUCCESS_DELETE = 'Registro eliminado con éxito.',

  // Mensajes de lógica de negocios
  SUCCESS_RESTART_PASSWORD = 'Se ha enviado una nueva contraseña por correo.',
  SUCCESS_RESEND_MAIL_ACTIVATION = 'Se ha enviado un nuevo correo de activación.',
  SUCCESS_ACCOUNT_UNLOCK = 'Cuenta desbloqueada exitosamente.',
  INVALID_USER_CREDENTIALS = 'Credenciales de usuario inválidas.',
  NO_PERMISSION_USER = 'El usuario no tiene roles asignados.',
  INVALID_USER = 'El usuario no existe o no tiene un estado válido.',
  INVALID_CREDENTIALS = 'Credenciales incorrectas.',
  INACTIVE_USER = 'El usuario está inactivo.',
  PENDING_USER = 'El usuario está pendiente de activación. Revisa tu correo electrónico.',
  INACTIVE_PERSON = 'El registro de persona está inactivo.',
  INVALID_PASSWORD_SCORE = 'La nueva contraseña no cumple con el nivel de seguridad necesario.',
  USER_BLOCKED = 'El usuario ha sido bloqueado debido a demasiados intentos fallidos de inicio de sesión. Revisa tu correo electrónico.',
  SUBJECT_EMAIL_ACCOUNT_ACTIVE = 'Generación de credenciales.',
  SUBJECT_EMAIL_ACCOUNT_RECOVERY = 'Revisa tu bandeja de correo. Enviamos un enlace para que puedas recuperar tu cuenta.',
  SUBJECT_EMAIL_ACCOUNT_RESET = 'Restauración de contraseña.',
  SUBJECT_EMAIL_ACCOUNT_LOCKED = 'Bloqueo temporal de cuenta.',
  EXISTING_USER = 'Ya existe un usuario registrado con el mismo número de documento.',
  EXISTING_EMAIL = 'Ya existe un usuario registrado con el mismo correo electrónico.',
  NEW_USER_ACCOUNT = '¡Usuario creado exitosamente!',
  NEW_USER_ACCOUNT_VERIFY = 'Activación de cuenta.',
  ACCOUNT_ACTIVED_SUCCESSFULLY = '¡Activación de cuenta exitosa!',
  NO_PERMISSION_FOUND = 'Rol no encontrado.',
  INVALID_ROLE = `Rol incorrecto`,

  // Parámetros
  REPEATED_PARAMETER = 'Parámetro repetido.',
  NOT_FOUND_PARAMETER = 'No se encontraro el parametro solicitado.',

  //Entidades
  NOT_FOUND_ENTITY = 'La entidad solicitada no ha sido encontrada',
  INACCESSIBLE_ENTITY = 'Los recursos de esta entidad son inaccesibles',
  ENTITY_ALREADY_EXISTS = 'Ya existe esa entidad',
  ENTITY_SUPERIOR_INACTIVE = 'La entidad superior no se encuentra activa',
  ENTITY_DEPENDENCY_LIMIT = 'La entidad que seleccionaste llegó al límite de agencias dependientes',
  REPEATED_AGENCY_NAME = 'Ya existe una Agencia con el mismo nombre',
  REPEATED_AGENCY_SIGLA = 'Ya existe una Agencia con la misma sigla',
  REPEATED_UNIT_NAME = 'Ya existe una Unidad con el mismo nombre',
  REPEATED_UNIT_SIGLA = 'Ya existe una Unidad con la misma sigla',
  REPEATED_ENTITY_SIGLA = 'Ya existe una entidad con la misma sigla',

  // Flujos
  REPEATED_FLOW = 'Ya existe un flujo con este nombre.',
  EXCEPTION_NODO_INICIO = 'Ya existe el inicio del flujo.',
  EXCEPTION_NODO_DERIVADOR = 'Ya existe el derivador del flujo.',
  EXCEPTION_NODO_FINAL = 'Ya existe el final del flujo.',
  EXCEPTION_CONEXION_INICIO_FIN = 'Inicio solo puede estar conectado a formulario o interoperabilidad.',
  EXCEPTION_CONEXION_CANTIDAD_ORIGEN = 'Solo puede tener un conector.',
  EXCEPTION_CONEXION_DECISION_FIN = 'Decisión no puede estar conectada a fin.',
  EXCEPTION_CONEXION_OBSERVAR = 'En caso de observación solo puede conectarse a un nodo formulario.',
  EXCEPTION_CONEXION_RECHAZAR = 'En caso de rechazo solo puede conectarse a un nodo mensajería o fin.',
  NOT_FOUND_NODE = 'No se encontró el nodo solicitado.',
  EXCEPTION_CONEXION_INICIO = 'El flujo debe estar conectado a un nodo inicial.',
  NOT_FOUND_FLOW = 'No se encontró el flujo solicitado.',
  NO_FOUND_CONEXIONS = 'No se encontraron conexiones.',
  NOT_EDITABLE_FLOW = 'No se pudo completar esta acción verifique que el estado del flujo sea valido para edición.',
  NODES_REQUIRED = 'El flujo no tiene nodos.',
  EXCEPTION_CONEXION_CONTINUAR = 'El nodo formulario admite solo una conexión de entrada del tipo "continuar".',

  //Nodos
  EXCEPTION_NODO_FORM_FORMULARIO = 'El nodo debe tener asignado un formulario',
  EXCEPTION_NODO_PERMISOS = 'El nodo no tiene permisos asignados',
  EXCEPTION_NODO_IOP_SERVICIO = 'El nodo debe tener asignado un servicio.',
  EXCEPTION_NODO_IOP_SERVICIO_PARAMETROS = 'Debe asignar parametros para el servicio en el nodo.',
  EXCEPTION_NODO_CERTIFICADO = 'El nodo debe tener asignado un certificado.',
  EXCEPTION_NODO_CERTIFICADO_FIRMA = 'El nodo debe tener asignado un certificado de firma digital.',
  EXCEPTION_NODO_CERTIFICADO_FIRMA_GRUPO_SOLICITANTE = 'El grupo requiere un grupo de operadores para firmar digitalmente.',
  EXCEPTION_NODO_CERTIFICADO_FIRMA_GRUPO = 'El nodo debe tener asignado un grupo de firmadores.',
  EXCEPTION_NODO_CERTIFICADO_DATOS_QR = 'Los datos en QR - Seguro, no estan bien configurados.',
  EXCEPTION_NODO_DATA_ENTRY = 'La entrada de datos no esta bien configurada.',
  EXCEPTION_NODO_DATA_ENTRY_LIST = 'La entrada de datos de listas no esta bien configurada.',
  EXCEPTION_NODO_DATA_ENTRY_LIST_ITEM = 'Defina al menos un campo para la entrada de datos de listas.',
  EXCEPTION_NODO_DATA_ENTRY_REFERENCE = 'La entrada de datos hace referencia a un nodo inexistente.',
  EXCEPTION_NODO_DERIVADOR_RUTAS = 'Las rutas de derivaciones no estan bien configuradas.',
  EXCEPTION_NODO_DERIVADOR_ENTIDAD = 'Una o más entidades no han sido encontradas.',
  EXCEPTION_NODO_DERIVADOR_RUTAS_VACIA = 'Defina al menos una ruta de derivación.',

  EXCEPTION_NODO_SALIDA_OUTPUT = 'La salida condicional de datos no esta bien configurada.',
  EXCEPTION_NODO_TRATAMIENTO_OUTPUT = 'Tratamiento no esta bien configurada.',
  EXCEPTION_NODO_LISTA_OUTPUT = 'Lista no esta bien configurada.',
  EXCEPTION_NODO_SALIDAS = 'Debe especificar al menos un tipo de salida.',
  EXCEPTION_NODO_DESICION_GATE = 'Las compuertas no estan bien configuradas',
  EXCEPTION_NODO_MESSAGE = 'El mensaje no esta bien configurado',
  EXCEPTION_NODO_PAY_PRODUCTS = 'Los productos o servicios no estan bien configurados',
  EXCEPTION_NODO_PAY_PRODUCTO_CANTIDAD = 'La cantidad del producto debe ser mayor a cero.',
  EXCEPTION_NODO_PAY_PRODUCTO_PRECIO = 'El precio del producto debe ser mayor a cero.',
  EXCEPTION_NODO_PAY_PPE = 'El Nodo debe tener una Credencial PPE',
  EXCEPTION_NODO_PAY_BANCO = 'Se requiere un numero de cuenta bancaria.',
  INIT_NODE_REQUIRED = 'Se requiere un nodo incio.',
  END_NODE_REQUIRED = 'Se requiere un nodo final.',
  NODE_EXCEEDED_ALLOWED_OUTPUTS = 'El nodo excedió la cantidad de salidas permitidas.',
  NODE_WITH_INVALID_PATH = 'Algúna ruta de este nodo no puede encontrar al nodo final.',
  NODE_ISOLATED = 'El nodo se encuentra aislado.',
  NOT_FOUND_ASSIGN = 'No se encontró la asignación.',
  CONTINUE_OUTPUT_INVALID = 'Configure una salida para el nodo.',
  REJECT_OUTPUT_INVALID = 'Configure una salida en caso de rechazo.',
  OBSERVE_OUTPUT_INVALID = 'Configure una salida en caso de observacón.',
  NOT_FOUND_RESOURCE = 'No se estableció un recurso para este nodo',
  NOT_FOUND_NEXT_NODE = 'No existe nodo siguiente después del nodo Inicio',
  NOT_FOUND_NODE_GRAPH = 'No existe el nodo en el grafo',
  NOT_FOUND_NODE_INICIO = 'No se encontró el nodo Inicio',
  NOT_FOUND_OBJECT = 'No se encontró el objeto solicitado',
  NOT_FOUND_OPERATION_TYPE = 'No se reconoce el tipo de operación',

  //Roles
  NOT_FOUND_ROLE = 'No se encontró el rol padre especificado. Verifique que el rol padre existe antes de crear un nuevo rol.',
  MISSING_ANCESTOR = 'El campo idAncestro es obligatorio para la crearión de un nuevo rol.',
  NOT_IS_OPERATOR = 'Los usuarios deben tener el rol operador.',
  INVALID_ROLE_FOR_USER = 'El usuario tiene otro rol asignado en el sistema.',
  NOT_FOUND_USER_ROLE = 'No se encontró el usuario rol.',
  NOT_FOUND_ONE_OR_MORE_ROLES = 'No se encontró uno o más roles solicitados.',

  //Persona
  NOT_FOUND_PERSON = 'No se encontró a la persona.',

  //Configuracion de la entidad
  NOT_FOUND_ENTITY_CONFIGURATION = 'No se encontró la configuración de la entidad solicitada.',

  //Usuario
  NOT_FOUND_USER = 'No se encontró al usuario.',
  USER_ALREADY_REGISTERED = 'El usuario ya se encuentra registrado.',
  INSUFFICIENT_PERMISSIONS_UPDATE = 'No tiene permisos suficientes para modificar el usuario',

  //Entidades
  NOT_FOUND_PROCEDURE = 'El trámite solicitado no ha sido encontrada.',
  PROCEDURE_ALREADY_EXISTS = 'Ya existe ese trámite.',
  DELETE_ENTITY_USER = 'No es posible eliminar una entidad si tiene una o más usuarios activos',
  DELETE_ENTITY_DEPENDENCY = 'No es posible eliminar una entidad si tiene una o más entidades dependientes',

  //Formulario
  NOT_FOUND_FORM = 'El formulario solicitado no ha sido encontrado.',
  PDF_NOT_AVAILABLE = 'PDF no disponible para este tipo de nodo.',
  NOT_EDITABLE_DOC = 'No se pudo completar esta acción verifique que el estado del formulario sea válido para edición.',
  DOCUMENT_TYPE_FORM = 'Debe ser un documento de tipo formulario',

  //Certificado
  NOT_FOUND_CERTIFICATE = 'El certificado solicitado no ha sido encontrado.',
  QR_REQUIRED = 'El certificado debe contener al menos un  QR',

  //Campo de Formulario
  NOT_FOUND_FIELD = 'El campo de formulario solicitado no ha sido encontrada.',

  //Objetos de Formulario
  NOT_FOUND_OBJECT_FORM = 'El objeto de formulario solicitado no ha sido encontrado.',

  //Grupos
  NOT_FOUND_GROUP = 'No se encontró el grupo solicitado.',
  USER_ALREADY_IN_GROUP = 'Alguno de los usuarios ya esta en el grupo',
  EXCEPTION_DELETE_GROUP = 'El grupo tiene operadores asignados, no se puede eliminar.',
  NOT_PUBLISHED_GROUP = 'El grupo no se encuentra publicado',
  NOT_FOUND_GRUPO_SOLICITANTE = 'No se encontró el grupo SOLICITANTE',
  GROUP_CANNOT_ACTIONS = 'Este grupo no puede observar ni rechazar trámites.',
  GROUP_INVALID = 'El grupo no es válido.',

  //Permisos
  NOT_FOUND_GROUP_PERMISSION = 'No se encontraron los permisos solicitados.',

  //Peticion
  NOT_FOUND_PETITION = 'No se encontró la petición solicitada.',
  //URL Petición
  INVALID_BASE_URL = 'La URL Base proporcionada no es válida.',
  INVALID_SOURCE_URL = 'La URL Recurso proporcionada no es válida',
  INVALID_STATUS_URL = 'La URL Estado proporcionada no es válida.',

  //Catalogo de tramtie
  NOT_FOUND_PROCEDURE_CATALOG = 'No se encontró el tramite  solicitado en el catálogo.',

  //Credenciales
  NOT_FOUND_CREDENTIAL = 'No se encontró la credencial solicitada.',
  NOT_FOUND_CREDENTIAL_PPE = 'No se encontró la credencial PPE.',
  NOT_FOUND_CREDENTIAL_PPTE = 'No se encontró la credencial PPTE.',
  CANNOT_DELETE_CREDENTIAL = 'No se puede realizar la acción en estado',
  VERIFIED_CREDENTIAL = 'Verifique que la contraseña del certificado sea correcta',
  CREDENTIAL_IN_USE = 'La credencial esta siendo usado en uno o más servicios publicados',
  CREDENTIAL_EXPIRED = 'La credencial esta expirada, verifique por favor.',

  //Llaves
  NOT_FOUND_ENTITY_KEY = 'La llave de la entidad solicitada no fue encontrada',

  //Trámite certificacion
  INVALID_RECLAMO_TRAMITE = 'El reclamo no es válido. El trámite no pertenece a tu agencia.',

  //Trámite pasos
  NOT_FOUND_STEP_CERTIFICATION = 'No se encontró el paso de trámite solicitado.',

  //Peticiones de formulario
  ERROR_EVALUACION = 'Ocurrió un error de contrastación. Verifique los datos ingresados.',

  //Grafo
  NOT_FOUND_GRAPH = 'No se encontró el grafo solicitado.',
  NOT_FOUND_ROOT_NODE = 'No se encontró el nodo raíz.',

  //Validacion de formulario
  VALIDATION_FAILED = 'Se encontraron errores de validación.',
  VALIDATION_SUCCESS = 'Validación exitosa. No se encontraron errores.',
  WRONG_EXPRESION = 'No se pudo validar el formulario, contactesé con soporte técnico.',
  DATA_INTEGRITY_ERROR = 'Se identificaron errores de integridad.',
  INVALID_EXPRESSION = 'La expresión no es válida',

  //Grupo es usado en una peticion activa
  EXCEPTION_GRUPO = 'El grupo es utilizado en un flujo no se puede inactivar o eliminar.',

  //Strategias
  EXCEPTION_STRATEGIA_NO_ENCONTRADA = 'No existe una estrategia para el tipo de nodo.',

  // Trámite
  NOT_FOUND_TRAMITE = 'No se encontró el trámite solicitado.',

  //Trámite Certificacion
  NOT_FOUND_TRAMITE_CERTIFICACION = 'No se encontró el trámite certificación solicitado.',
  NOT_FOUND_TRAMITE_ARCHIVO = 'No se encontró el trámite archivo solicitado.',
  NOT_FOUND_DECISION = 'No se encontró la decision solicitada.',
  NOT_FOUND_TAREA = 'No se encontró la tarea solicitada.',
  NOT_FOUND_IOP = 'No se encontró el IOP solicitado.',
  SUCCESS_EVALUATION = 'Evaluación exitosa.',
  SUCCESS_ROUTE = 'Derivación de agencia exitosa.',
  NOT_FOUND_ROUTE = 'No se encontró una agencia de salida. Se derivo a la agencia central.',
  INVALID_OUTPUT_DATA = 'Existen atributos de salida sin su valor, producto de la evaluación.',
  NOT_FOUND_COMPUERTA = 'No se encontró una compuerta de salida, que cumpla con alguna condición de evaluación.',
  NOT_FOUND_RUTA = 'No se encontró una agencia de salida, que cumpla con alguna condición de evaluación.',
  BAD_CONFIGURACION_COMPUERTA = 'No se encontró la compuerta de salida en los nodos siguientes',
  NOT_FOUND_TRAMITE_PAGO = 'No se encontró el tramite pago solicitado.',
  NOT_FOUND_SOLICITANTE = 'El solicitante no tiene un rol solicitante activo.',
  INVALID_REASSIGN = 'No se puede reasignar al mismo usuario.',

  CITE_VALIDATION = 'Ya existe un formulario con el mismo CITE verifique por favor`',
  CODE_VALIDATION = 'Ya existe un documento con el mismo código de identificación, verifique por favor',
  PASO_NO_HABILITADO = 'Este paso no esta habilitado',
  NOT_FOUND_TRAMITE_ENTIDAD = 'No se encontró el tramite entidad solicitado.',

  // Reporte
  NOT_FOUND_REPORTE = 'No se encontró el reporte solicitado.',

  // PDF con Javascript
  PDF_CONTAINS_SCRIPT = 'Archivo potencialmente peligroso detectado, verifique e intente nuevamente',
}
