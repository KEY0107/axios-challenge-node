# Documentación de uso de IA

> **Candidato/a:** completa esta plantilla. Es un **entregable obligatorio** del reto.
> No hay respuestas "correctas": queremos ver **cómo diriges y validas** a la IA.
> Sé honesto/a — un uso reflexivo suma mucho más que fingir que no la usaste.

---

## 1. Herramientas utilizadas

_(Ej.: Claude Code, ChatGPT, GitHub Copilot, Cursor, etc. Indica versión/modelo si lo sabes.)_

- ChatGPT (modelo GPT-5.5-mini) para analizar el proyecto, revisar la arquitectura, validar decisiones de diseño y ayudarme con esta documentación.
- Claude Code para revisar el repo, entender el patrón que ya existía y acompañarme durante la implementación del módulo Teams.


## 2. ¿Cómo la usaste? (flujo general)

_Describe en 3–6 líneas tu forma de trabajar con IA en este reto: para diseñar, generar boilerplate, escribir tests, depurar, revisar, documentar…_

Usé la IA sobre todo para analizar y revisar, no para que tomara las decisiones por mí. Antes de escribir código le pedí que revisara a fondo el módulo Favorites, para entender cómo estaba estructurado el proyecto y qué reglas seguía, y desde ahí fuimos construyendo Teams paso a paso, confirmando cada decisión antes de avanzar en vez de aceptar todo de una.

## 3. Prompts clave

_Comparte los 2–4 prompts que más impacto tuvieron. Puedes resumirlos._

### Prompt 1
```
Estoy trabajando en un reto técnico donde debo agregar un nuevo módulo llamado Teams dentro de un backend existente.

Antes de implementar cualquier código, analiza únicamente el módulo Favorites y documenta el patrón arquitectónico que debo replicar para Teams.

Necesito que revises:
- Estructura de archivos involucrados.
- Responsabilidad de cada capa (models, controllers, routes, services, tests).
- Cómo se manejan errores con HttpError.
- Cómo se utiliza asyncHandler.
- Cómo se aplica autenticación.
- Cómo se realizan validaciones de negocio.
- Cómo se implementa ownership.
- Cómo se escriben los tests.

No propongas cambios ni código todavía. El objetivo es obtener una guía de consistencia con el proyecto existente para evitar introducir una arquitectura diferente.
```
**Para qué lo usé / resultado:**
Lo usé para entender bien el proyecto antes de tocar el codigo. Con esto confirmé que Teams debía seguir el mismo patrón que Favorites: la lógica va en el controlador (sin agregar una capa de servicio aparte), las asociaciones se registran todas en models/index.js, y los tests siguen la misma estructura que ya existía.

### Prompt 2
```
Con base en el análisis del módulo Favorites, ayúdame a diseñar la implementación del módulo Teams sin escribir código todavía.

El objetivo es agregar:
- Team: nombre del equipo y relación con usuario.
- TeamMember: miembros Pokémon asociados al equipo.

Debes respetar estrictamente estas reglas:
- No crear teams.service.js porque el proyecto no utiliza servicios por módulo.
- Mantener la organización actual por capas técnicas.
- No modificar Favorites.
- Reutilizar assertSpeciesExists del servicio existente de PokeAPI.
- Mantener el mismo estilo de Sequelize utilizado actualmente.

Antes de generar archivos, identifica posibles ambigüedades de diseño y pregúntame antes de decidir:
- Campos explícitos o implícitos en modelos.
- Asociaciones necesarias.
- Alias de Sequelize.
- Reglas de cascada.
- Validaciones necesarias.
```
**Para qué lo usé / resultado:**
Lo usé para revisar el diseño antes de programar. Me ayudó a notar puntos que no eran obvios a simple vista, como si debía declarar userId y teamId directamente en los modelos, dónde poner las asociaciones, y si debía usar eliminación en cascada. Fui decidiendo cada punto en lugar de aceptar todo de una, para no perder consistencia con Favorites.

## 4. Qué acepté, rechacé o corregí de la IA

_Lo más importante de este documento._ Da ejemplos concretos:

| Sugerencia de la IA | ¿Acepté / rechacé / corregí? | ¿Por qué? |
|---|---|---|
| Crear una capa `teams.service.js` para separar reglas de negocio | Rechacé | Es una práctica válida en general, pero no encajaba con cómo está armado el proyecto. Favorites maneja todo en el controlador, así que seguir ese mismo patrón hace todo más simple y fácil de revisar. |
| Implementar Teams usando una tabla Team y una tabla TeamMember en vez de guardar los miembros como JSON | Acepté | Encajaba con cómo Sequelize maneja las relaciones, y permitía controlar bien las asociaciones, el límite de miembros y futuras reglas. |
| Crear un middleware de autenticación específico para Teams | Rechacé | El proyecto ya tiene `authenticate`, y duplicarlo sólo generaría inconsistencia y más cosas que mantener. |
| Buscar equipos por id y después validar si pertenecen al usuario | Rechacé | El reto pedía específicamente no revelar si un equipo ajeno existe o no. Por eso se mantuvo usar `where: { id, userId }` en una sola consulta y responder siempre 404. |
| Modificar Favorites para reutilizar lógica común | Rechacé | El reto decía explícitamente que no había que tocar ese módulo. |


## 5. Decisiones de diseño que tomaste tú

_¿Qué decidiste con tu propio criterio (y no delegaste a la IA)? Ej.: modelo de datos, cómo aplicar la regla de "sin duplicados", el status 404 vs 403 para ownership, etc._

- Seguir la misma arquitectura de Favorites en vez de meter una capa de servicios nueva.
- Usar dos tablas relacionadas (`Team` y `TeamMember`) porque reflejan bien que un equipo tiene varios miembros.
- Poner todas las asociaciones de Sequelize en `models/index.js`, tal como ya se hacía.
- Usar `assertSpeciesExists` como única forma de validar contra PokeAPI, sin duplicar esa lógica.
- Aplicar el ownership siempre con `req.user.id` (el que viene del middleware de autenticación), nunca con un id que mande el cliente.
- Responder 404 tanto si el equipo no existe como si es de otro usuario, para no revelar si existe o no.
- Terminar bien lo obligatorio del reto antes de meterme con el bonus.

## 6. ¿Dónde te falló o te "alucinó" la IA?

_Si detectaste código incorrecto, APIs inventadas, o sugerencias que no aplicaban al proyecto, cuéntalo. Detectar esto es una señal muy positiva para nosotros._

Al principio la IA propuso agregar una capa `teams.service.js` para separar las reglas de negocio del controlador. Es una buena práctica en general, pero no encajaba aquí porque Favorites no la usa, y lo que pedía el reto era mantener consistencia con lo que ya existía.

También tuve que revisar de cerca algunas sugerencias sobre los modelos de Sequelize, porque al principio no quedaba claro si debía declarar las llaves foráneas (`userId`, `teamId`) directamente en los modelos. Revisando el código de `Favorite` confirmé que eso se maneja aparte, en `models/index.js`, así que seguí ese mismo patrón.


## 7. ¿Qué harías distinto con más tiempo?

- Implementar `PATCH /api/teams/:id` para poder editar un equipo ya creado (nombre y/o miembros). No lo hice porque, a diferencia del `PATCH` de Favoritos que sólo cambia un campo, aquí hay que decidir cómo se editan los miembros (¿se reemplazan todos o se agregan/quitan de a uno?), volver a validar el límite de 6, volver a validar contra PokeAPI si hay miembros nuevos, y volver a revisar duplicados.

- Crear una pantalla para Teams en el frontend, con estilo e incluso modo oscuro.

- Mejorar en general la parte visual del frontend, porque ahora mismo todo está pensado en que funcione, no en la presentacion al usuario.

- Agregar más tests, por ejemplo para probar el ownership entre distintos usuarios y confirmar que el borrado en cascada de los miembros funciona de verdad.
