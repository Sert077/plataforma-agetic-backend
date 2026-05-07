# Validacion de flujos

## Índice

- [Introducción](#introducción)
- [Logica de validación](#logica-de-validación)
- [Clases](#clases)

### Introducción

Se encarga de validar que los flujos configurados por el administrador de unidad cumplan con una configuracion y estructura válida.

### Validación de configuración de nodos

Pensando dar una mejor experiencia de usuario para el administrador de unidad, la configuracion de flujos permite un guardado incremental, es decir, que se puede guardar un flujo parcialmente configurado y continuar con la configuracion en una fecha posterior.

Por lo tanto, se requiere validar que los nodos cumplan con una configuracion valida, en el sentido de haber definido todos los campos obligatorios y que los valores sean validos.

### Validación estructural

Ademas de la validación de configuaciones se requiere que el flujo cumpla con una estructura valida:

- Evitar que los flujos conformen bucles sin salida que provoquen un estancamiento en el proceso del trámite.
- Validar que los nodos tengan una cantidad de salidas validas.

### Logica de validación

Se implementa el patron de diseño visitor para validar la configuracion de los nodos.

```plantuml
@startuml
Usuario -> Servicio: Validar Flujo
Servicio -> "Base de datos": Obtener nodos y conexiones
"Base de datos" --> Servicio: Devuelve nodos y conexiones
Servicio -> Servicio: Genera una estructura de datos de tipo grafo
Servicio -> Servicio: Crea una instancia de erroresFlujo
Servicio -> Servicio: Crea una instancia de MainVisitorContext
Servicio -> MainVisitor: erroresFlujo + nodos + contexto
MainVisitor -> MainVisitor: Iterar y llamar a otros visitor
Servicio --> Usuario: devuelve erroresFlujo[]
@enduml
```

##### Visitors

- `MainVisitor`: Visitor principal que itera sobre los nodos y llama a los visitores secundarios dependiendo del tipo de nodo y las validaciones que se requieran.
- `MapeoVisitor`: Visitor que asegura que la configuracion de mapeo sea válida
- `SalidaVisitor`: Visitor que valida que los nodos tengan una cantidad de salidas validas.
- `BucleVisitor`: Visitor que valida que los nodos no conformen bucles sin salida.
- `ConfiguracionVisitor`: Visitor que valida que los nodos cumplan con una configuracion valida.

### Clases

#### `ErroresFlujo`

Esta clase se encarga de asjuntar los errores de validacion de los nodos. Véase en [errores-flujo.ts](/src/application/flujo/validation/util/errores-flujo.ts)

##### Propiedades

- `errores: { [key: string]: string[] }`: Diccionario de errores, donde la clave es el identificador del nodo y el valor es un array de strings con los errores.

#### `NodoGrafo`

La idea de usar esta clase es no afectar directamente a los nodos, en cambio se crea una representacion del grafo que se puede recorrer y validar. Esta clase acepta visitores para realizar la validacion de los nodos. Véase en [nodo-grafo.ts](/src/application/flujo/validation/util/nodo-grafo.ts)

##### Propiedades

- `nodo: Nodo`: Nodo del flujo.
- `nodosHijos: NodoGrafo[]`: Array de nodos hijos.
- `conexiones: Conexion[]`: Array de conexiones.
- `estadoConexionFin: EstadoConexionFin`: Estado de la conexion con el nodo final. se usa para mejorar la busqueda de nodos.

#### `MainVisitorContext`

Esta interfaz representa el contexto de validacion de flujos, pensado para dar acceso a ciertos datos que se requieren para la validación de los nodos. como el mapeo de codigos de los nodos del flujo y los nodos visitados.

##### Propiedades

- `visitados: string[]`: Array de strings con los identificadores de los nodos visitados.
- `mapeoVisitorContext: Record<string, string[]>`: Diccionario de mapeo de codigos de los nodos del flujo.
