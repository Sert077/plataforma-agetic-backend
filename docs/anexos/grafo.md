# Documentación - Grafo

## Índice

- [Documentación - Grafo](#documentación---grafo)
  - [Índice](#índice)
  - [Resumen](#resumen)
  - [Clases](#clases)
    - [`ConexionFlujo`](#conexionflujo)
      - [Propiedades](#propiedades)
      - [Constructor](#constructor)
    - [`NodoFlujo`](#nodoflujo)
      - [Propiedades](#propiedades-1)
      - [Constructor](#constructor-1)
    - [`GrafoFlujo`](#grafoflujo)
      - [Propiedades](#propiedades-2)
      - [Constructor](#constructor-2)
  - [Metodos](#metodos)

## Resumen

Este archivo define un conjunto de clases para modelar un grafo de flujo en base a nodos y conexiones se pretende usar esta estructura de datos para realizar **consultas** y aligerar la carga de la base de datos. Las clases principales son:

- `ConexionFlujo`: Representa una conexión entre dos nodos.
- `NodoFlujo`: Representa un nodo en el flujo, con una lista de conexiones.
- `GrafoFlujo`: Representa el grafo completo, que contiene nodos y sus conexiones, y proporciona métodos para manipular y validar el flujo.

## Clases

### `ConexionFlujo`

Esta clase representa una conexión entre dos nodos en el grafo.

#### Propiedades

- `origen: NodoFlujo`: Nodo origen de la conexión. (origen representa el mismo NodoFujo).
- `destino: NodoFlujo`: Nodo destino de la conexión. (representa al hijo de NodoFlujo)

#### Constructor

```ts
constructor(origen: NodoFlujo, destino: NodoFlujo)
```

### `NodoFlujo`

Esta clase representa los nodos del grafo

#### Propiedades

- `idNodo: string`: El id del nodo. (Para acceder facilmente al id del nodo)
- `nodo: Nodo`: La entidad nodo recuperada tipicamente de la base de datos
- `conexiones: ConexionFlujo[]`: Guarda todas las conexiones de este nodo

#### Constructor

```ts
constructor(nuevoNodo: Nodo)
```

### `GrafoFlujo`

Esta clase representa al grafo, proporciona metodos para realizar consultas sobre esta estructura de datos de tipo grafo.

#### Propiedades

- `nodos: { [key: string]: NodoFlujo }`: Diccionario de NodoFlujo en el grafo, donde la clave es el identificador del nodo.
- `nodoRaiz: NodoFlujo`: Nodo raíz del grafo.
- `conexiones: Conexion[]`: Entidades de tipo Conexion tipicamente recuperadaos de la base de datos

#### Constructor

```ts
constructor(nuevoNodo: Nodo)
```

## Metodos

```ts
cargarGrafo(nodos: Nodo[], conexiones: Conexion[]): void
```

Carga los nodos y conexiones en el grafo, creando las instancias de NodoFlujo y ConexionFlujo correspondientes.

```ts
buscarNodo(idNodo: string): NodoFlujo | undefined
```

Busca un nodo por su ID en el diccionario y lo retorna.

```ts
buscarNodoGrafo(idNodo: string, raiz?: NodoFlujo, memoria?): NodoFlujo | undefined
```

Realiza una búsqueda en profundidad (DFS) en el grafo para encontrar un nodo por su ID, utilizando una raíz opcional y una memoria de nodos visitados. (la diferencia con el anterior es que este ecorre el grafo, puede ser util para realizar validaciones)

```ts

obtenerNodoRaiz(): NodoFlujo
```

Retorna el nodo raíz del grafo.

```ts
obtenerNodosAnteriores(idNodoFin?: string, excepciones?: string[]): { [key: string]: Nodo }
```

Obtiene los nodos anteriores al nodo de fin, excluyendo ciertos tipos de nodos especificados en las excepciones.

```ts
imprimir(): void
```

Imprime el flujo del grafo comenzando desde el nodo raíz. (utilizado para hacer pruebas, eliminar cuando ya no se necesite)

```ts
imprimirRango(idInicio: string, idFin: string): void
```

Imprime el flujo entre dos nodos específicos.

```ts
obtenerConexionesDelNodo(idNodo: string): NodoFlujo[]
```

Retorna las conexiones del nodo dado.

```ts
esNodoValido(idNodo: string): boolean
```

`Validacion` verifica si un nodo es válido. Un nodo es válido si tiene al menos una conexión de entrada y una de salida.

```ts

esConexionValido(idNodo: string): boolean
```

`Validacion` verifica si una conexión es válida para el nodo dado. Una conexión es válida si no forma bucles.

```ts
existeNodoSiguiente(idNodo: string): boolean
```

`Validacion` verifica si existe un nodo siguiente al nodo dado, y si dicho nodo no es un nodo de fin.
