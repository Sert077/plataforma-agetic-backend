> <p><a href="./../../README.md">Documentación</a> / <a href="./../secuencias.md">Diagrama de secuencias</a> / Administración de usuarios</p>

# Diagrama de administración de usuarios

## Jerarquia de roles

```mermaid
flowchart TD
    %% Roles sin superior jerárquico (raíces del árbol)
    A[ADMINISTRADOR]
    S[SOLICITANTE]

    %% Roles con superior jerárquico
    AP[ADMINISTRADOR PLATAFORMA]
    AE[ADMINISTRADOR ENTIDAD]
    AU[ADMINISTRADOR UNIDAD]
    O[OPERADOR]
    SUP[SUPERVISOR]

    A --> AP
    AP --> AE
    AE --> AU
    AU --> SUP
    AU --> O
```

## Contrastacion de usuarios

```mermaid
sequenceDiagram
    title Contrastacion de usuarios
    autonumber

    participant Frontend
    participant Backend
    participant DB as Base de datos
    participant Segip

    Frontend->>Backend: Contrastar usuario
    activate Backend
    Backend->>Segip: Contrastar usuario
    activate Segip
    Segip-->>Backend: Confirmación de usuario contrastado
    deactivate Segip

    alt Si el usuario no se contrasta correctamente
        Backend-->>Frontend: Usuario no contrastado
    end

    Backend->>DB: Guardar contrastación en IOP
    activate DB
    DB-->>Backend: IOP guardado
    deactivate DB

    Backend->>Backend: Verifica si la persona ya existe
    alt Si la persona no existe
        Backend-->>DB: Guardar persona
        activate DB
        DB-->>Backend: Persona guardada
        deactivate DB
    end

    Backend-->>DB: Actualizar metadata de iop con persona
    activate DB
    DB-->>Backend: Metadata actualizada
    deactivate DB

    activate DB
    DB-->>Backend: Retorna persona guardada
    deactivate DB

    Backend-->>Frontend: Resultado de la contrastación + idIOP
    deactivate Backend
```

## Creacion de usuarios

```mermaid
sequenceDiagram
    title Creacion de usuarios
    autonumber

    participant Frontend
    participant Backend
    participant DB as Base de datos

    Frontend->>Backend: Crear usuario
    activate Backend

    Backend->>Backend: Valida los roles y la entidad
    Note right of Backend: Los roles asignados deben <br> coincidir con la jerarquia de roles
    alt Si los roles no coinciden
        Backend-->>Frontend: Roles no validos
    end

    Backend->>DB: Obtener IOP de contrastación
    activate DB
    DB-->>Backend: Retorna IOP de contrastación
    deactivate DB

    Backend->>DB: Obtener persona por metadata de iop
    activate DB
    DB-->>Backend: Retorna persona
    deactivate DB

    Backend->>DB: Buscar usuario
    activate DB
    DB-->>Backend: Retorna usuario
    deactivate DB

    alt Si el usuario existe
        Note over Backend: Si el usuario existe <br> verificar roles actuales
        Backend-->>Backend: Verificar roles actuales
        alt Si los roles provocan inconsistencias
            Backend-->>Frontend: Roles no validos
        end
        Backend->>DB: Actualizar usuario
        activate DB
        DB-->>Backend: Usuario actualizado
        deactivate DB
    else Si el usuario no existe
        Backend->>DB: Guardar usuario
        activate DB
        DB-->>Backend: Usuario guardado
        deactivate DB
    end

    Backend->>DB: Guardar roles
    activate DB
    DB-->>Backend: Roles guardados
    deactivate DB

    alt Si no tiene rol solicitante
        Backend->>DB: Agregar rol solicitante
        activate DB
        DB-->>Backend: Rol solicitante agregado
        deactivate DB
    end

    alt Si se envian grupos
        Backend->>DB: Agregar grupos
        activate DB
        DB-->>Backend: Grupos agregados
        deactivate DB
    end

    Backend->>DB: Invalidar IOP de contrastación
    activate DB
    DB-->>Backend: IOP invalidado
    deactivate DB

    Backend-->>Frontend: Usuario creado
    deactivate Backend
```

## Actualizacion de usuarios

```mermaid
sequenceDiagram
    title Actualizacion de usuarios
    autonumber

    participant Frontend
    participant Backend
    participant DB as Base de datos

    Frontend->>Backend: Actualizar usuario
    activate Backend

    Backend->>Backend: Valida los roles y la entidad
    Note right of Backend: Los roles asignados deben <br> coincidir con la jerarquia de roles
    alt Si los roles no coinciden
        Backend-->>Frontend: Roles no validos
    end

    Backend->>DB: Buscar persona
    activate DB
    DB-->>Backend: Retorna persona
    deactivate DB

    Backend->>DB: Actualizar persona
    activate DB
    DB-->>Backend: Persona actualizada
    deactivate DB

    Backend->>DB: Buscar usuario
    activate DB
    DB-->>Backend: Retorna usuario
    deactivate DB
    
    Backend->>DB: Actualizar usuario
    activate DB
    DB-->>Backend: Usuario actualizado
    deactivate DB

    alt Si se envian roles
        Backend->>DB: Actualizar roles
        activate DB
        DB-->>Backend: Roles actualizados
        deactivate DB
    end

    alt Si se envian grupos
        Backend->>DB: Actualizar grupos
        activate DB
        DB-->>Backend: Grupos actualizados
        deactivate DB
    end

    Backend-->>Frontend: Usuario actualizado
    deactivate Backend
```