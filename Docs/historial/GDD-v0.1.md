# Game Design Document (GDD)

**Proyecto:** Concurso televisivo multijugador
**Versión:** 0.1
**Estado:** Borrador inicial
**Plazo de desarrollo:** 10-11 días
**Nombre comercial:** Pendiente de decidir

## 1. Concepto general

Videojuego multijugador inspirado en Ahora Caigo y Mario Party, con una estética 3D low poly y elementos propios del género friendslop.

Los jugadores participan en un concurso televisivo en el que deben responder preguntas simultáneamente. Aquellos que acierten se clasifican para un minijuego competitivo. El ganador del minijuego obtiene un punto.

El primer concursante que consiga cinco puntos gana el concurso.

### Características generales

| Característica | Descripción |
|---|---|
| Género | Party game, trivia, friendslop |
| Plataforma | PC - Windows |
| Jugadores | 2-4 |
| Multijugador | Online mediante salas privadas |
| Perspectiva | Tercera persona |
| Estética | 3D low poly |
| Duración estimada | 5-15 minutos |
| Motor gráfico | Unity |
| Programación | C# |
| Monetización | Ninguna |
| Plazo de desarrollo | 10-11 días |

### Referencias

- Ahora Caigo: preguntas, trampillas y ambientación televisiva.
- Mario Party: minijuegos y competición.
- Trivia Murder Party: combinación de preguntas y pruebas.
- Gang Beasts: personajes caricaturescos y situaciones cómicas.
- Fall Guys: minijuegos sencillos y accesibles.
- R.E.P.O.: interacciones divertidas entre amigos.

## 2. Objetivos del diseño

- Crear partidas rápidas y rejugables.
- Combinar conocimientos y habilidad.
- Permitir jugar entre dos y cuatro personas.
- Evitar eliminaciones permanentes.
- Generar situaciones divertidas entre amigos.
- Mantener una complejidad técnica asumible.
- Facilitar la incorporación de nuevos minijuegos y preguntas.
- Completar una versión funcional en una semana y media.

## 3. Bucle principal del juego

1. Los jugadores entran en una sala privada.
2. Comienza el concurso.
3. Se presenta una pregunta.
4. Todos responden simultáneamente.
5. Se validan las respuestas.
6. Los jugadores que fallan caen por sus trampillas.
7. Los jugadores que aciertan se clasifican al minijuego.
8. Se selecciona un minijuego compatible con los clasificados.
9. El ganador consigue un punto.
10. Todos regresan al plató.
11. Se inicia una nueva ronda.
12. El primer jugador que consiga cinco puntos gana.

### Diagrama del flujo

```mermaid
flowchart TD
    A[Inicio del concurso] --> B[Pregunta simultánea]
    B --> C[Validación de respuestas]
    C --> D{Número de aciertos}

    D -->|0 jugadores| B
    D -->|1 jugador| H[Asignar un punto]
    D -->|2-4 jugadores| E[Minijuego]

    E --> F[Determinar ganador]
    F --> H
    H --> I{Tiene 5 puntos}

    I -->|No| J[Regreso al plató]
    J --> B
    I -->|Sí| K[Fin del concurso]
```

## 4. Reglas del concurso

### 4.1. Clasificación

| Jugadores que aciertan | Resultado |
|---|---|
| 0 | Nueva pregunta |
| 1 | Consigue automáticamente un punto |
| 2 | Minijuego 1v1 |
| 3 | Minijuego competitivo de tres jugadores |
| 4 | Minijuego competitivo de cuatro jugadores |

### 4.2. Puntuación

- Cada ronda permite conseguir un máximo de un punto.
- Acertar una pregunta no garantiza obtener el punto.
- Ganar el minijuego otorga un punto.
- Fallar una pregunta no resta puntos.
- No existen vidas ni eliminaciones permanentes.
- El primer jugador que alcance cinco puntos gana.
- No existen bonificaciones por responder antes.

### 4.3. Espectadores

Los jugadores que fallen una pregunta caerán por una trampilla y pasarán temporalmente al modo espectador.

Durante el minijuego podrán:

- Observar a los participantes.
- Cambiar de cámara.
- Ver las puntuaciones.
- Aplaudir o abuchear, si se implementa esta función.

Inicialmente no podrán interferir en el resultado del minijuego.

Todos regresarán al plató al finalizar la ronda.

## 5. Sistema de preguntas

### 5.1. Funcionamiento

- Todos reciben la misma pregunta.
- Las respuestas son privadas.
- Existe un temporizador.
- Las respuestas se revelan simultáneamente.
- No responder equivale a fallar.
- No se repiten preguntas durante una partida.
- El sistema acepta diferencias de mayúsculas y tildes.
- El anfitrión valida las respuestas.

### 5.2. Modalidades iniciales

#### Completar palabra

Se presenta una pregunta cuya respuesta contiene letras ocultas.

Ejemplo:

Pregunta: ¿Cuál es la capital de Australia?

Respuesta mostrada: C _ N B _ R R A

Solución: CANBERRA

El jugador debe introducir las letras que faltan.

#### Tipo test

Se presentan cuatro respuestas posibles.

Pregunta: ¿Qué elemento químico tiene el símbolo Au?

- A. Plata
- B. Oro
- C. Aluminio
- D. Cobre

Respuesta correcta: B.

#### Verdadero o falso

Se presenta una afirmación que debe identificarse como verdadera o falsa.

Ejemplo:

Los pulpos tienen tres corazones.

Respuesta: Verdadero.

#### Anagramas

El jugador debe ordenar letras para formar una palabra.

Letras: F A J I R A

Respuesta: JIRAFA.

### 5.3. Modalidades adicionales

Pendientes de valorar:

- Identificar imágenes.
- Identificar siluetas.
- Reconocer sonidos.
- Adivinar canciones.
- Identificar banderas.
- Ordenar acontecimientos cronológicamente.
- Completar secuencias.
- Encontrar el intruso.
- Estimaciones numéricas.
- Adivinar personajes mediante pistas.
- Resolver operaciones matemáticas.
- Preguntas de memoria visual.
- Adivinar palabras mediante emojis.

### 5.4. Categorías

- Cultura general.
- Videojuegos.
- Geografía.
- Historia.
- Ciencia.
- Tecnología.
- Cine y televisión.
- Música.
- Deportes.
- Animales.
- Comida.
- Lógica.
- Matemáticas.

### 5.5. Dificultad

Distribución provisional:

| Dificultad | Porcentaje |
|---|---:|
| Fácil | 50 % |
| Media | 40 % |
| Difícil | 10 % |

La distribución deberá ajustarse mediante pruebas.

### 5.6. Banco de preguntas

Objetivo inicial: entre 100 y 150 preguntas.

Las preguntas se almacenarán en archivos JSON.

Ejemplo:

```json
{
  "id": 1,
  "type": "multiple_choice",
  "category": "Geografía",
  "difficulty": "easy",
  "question": "¿Cuál es la capital de Japón?",
  "options": [
    "Kioto",
    "Tokio",
    "Osaka",
    "Nagoya"
  ],
  "correctAnswer": "Tokio",
  "timeLimit": 15
}
```

Cada pregunta tendrá los siguientes atributos:

- Identificador.
- Tipo de pregunta.
- Categoría.
- Dificultad.
- Enunciado.
- Opciones, si corresponde.
- Respuesta correcta.
- Respuestas alternativas aceptadas.
- Tiempo disponible.
- Recursos multimedia opcionales.

## 6. Minijuegos

### 6.1. Requisitos generales

- Duración aproximada de 20-30 segundos.
- Compatibilidad con dos, tres y cuatro jugadores.
- Controles sencillos.
- Reutilización de personajes y escenarios.
- Un único ganador por ronda.
- Instrucciones breves antes de comenzar.
- Sin ventajas iniciales para ningún jugador.
- Resultado validado por el anfitrión.

### 6.2. Barra giratoria

**Prioridad:** P0.

Los jugadores se encuentran sobre una plataforma circular.

Una barra gira alrededor del escenario y aumenta progresivamente su velocidad.

Los jugadores deben saltar para evitarla.

Gana el último superviviente.

Mecánicas:

- Movimiento.
- Salto.
- Colisiones.
- Eliminación por caída.

### 6.3. Suelo de colores

**Prioridad:** P0.

El escenario está compuesto por plataformas de diferentes colores.

Se anuncia un color y los jugadores deben situarse sobre una plataforma de ese color.

Las demás plataformas desaparecen.

Gana el último superviviente.

Mecánicas:

- Movimiento.
- Identificación de colores.
- Plataformas dinámicas.
- Temporizador.

Los colores deberán incorporar símbolos para facilitar su identificación.

### 6.4. Cazamon edas

**Prioridad:** P1.

Los jugadores deben recoger monedas que aparecen por el escenario.

Gana quien consiga recoger más monedas antes de que termine el tiempo.

Mecánicas:

- Movimiento.
- Recogida de objetos.
- Generación de monedas.
- Puntuación individual.

### 6.5. Lluvia de objetos

**Prioridad:** P1.

Diferentes objetos caen desde el techo del plató.

Los jugadores deben esquivarlos para sobrevivir.

Gana el último superviviente.

Mecánicas:

- Movimiento.
- Generación de obstáculos.
- Colisiones.
- Eliminación.

### 6.6. Carrera de obstáculos

**Prioridad:** P2.

Los jugadores compiten para alcanzar una meta atravesando obstáculos.

Gana el primero en llegar.

### 6.7. Memoria

**Prioridad:** P2.

Se muestra una secuencia de colores o símbolos.

Los jugadores deben reproducirla correctamente.

Gana quien complete más secuencias.

### 6.8. Resumen de minijuegos

| Minijuego | Habilidad | Complejidad | Prioridad |
|---|---|---|---|
| Barra giratoria | Reflejos | Baja | P0 |
| Suelo de colores | Movimiento | Baja | P0 |
| Cazamon edas | Movimiento | Baja | P1 |
| Lluvia de objetos | Reflejos | Media | P1 |
| Carrera de obstáculos | Plataformas | Media | P2 |
| Memoria | Memoria | Baja-media | P2 |

## 7. Modalidades del concurso

### 7.1. Clásico

Prioridad P0.

- Todos contra todos.
- Entre dos y cuatro jugadores.
- Preguntas simultáneas.
- Minijuegos entre los clasificados.
- Primero en llegar a cinco puntos.

### 7.2. Personalizado

Prioridad P1.

Permite configurar:

- Puntos necesarios para ganar.
- Categorías de preguntas.
- Dificultad.
- Tiempo para responder.
- Minijuegos disponibles.

### 7.3. Por parejas

Prioridad P2.

Dos equipos de dos jugadores.

Los integrantes colaboran para conseguir puntos.

Las reglas de clasificación y cooperación están pendientes de definir.

### 7.4. Duelo rotatorio

Prioridad P2.

Dos jugadores compiten mientras los demás esperan su turno.

El ganador permanece y el perdedor pasa al final de la cola.

### 7.5. Asimétrico

Prioridad P2.

Modalidades 1v2 o 1v3.

Un jugador desempeña un papel diferente al resto, como controlar obstáculos o actuar como presentador.

### 7.6. Cooperativo

Prioridad P2.

Todos los participantes colaboran para conseguir un objetivo común.

Los jugadores deben superar preguntas y minijuegos cooperativos.

### 7.7. Prioridades

| Prioridad | Significado |
|---|---|
| P0 | Imprescindible para la entrega |
| P1 | Deseable si hay tiempo |
| P2 | Reservado para futuras versiones |

## 8. Balance del juego

### 8.1. Principios

El videojuego combina dos tipos de habilidad:

- Conocimientos para clasificarse.
- Habilidad mecánica para ganar minijuegos.

Un jugador con muchos conocimientos tendrá más oportunidades de puntuar, pero no necesariamente ganará todas las rondas.

Un jugador habilidoso en los minijuegos necesitará acertar preguntas para poder participar.

### 8.2. Configuración inicial

| Parámetro | Valor |
|---|---:|
| Jugadores mínimos | 2 |
| Jugadores máximos | 4 |
| Puntos para ganar | 5 |
| Tiempo por pregunta | 15 segundos |
| Tiempo por minijuego | 25 segundos |
| Transiciones por ronda | 5 segundos |
| Duración de ronda completa | 45 segundos |

### 8.3. Duración teórica

Con cuatro jugadores y cinco puntos para ganar:

- Victoria consecutiva: 5 rondas puntuables.
- Partida muy igualada: 17 rondas puntuables.
- Duración estimada: 3,75-12,75 minutos.

Las rondas sin aciertos, los desempates y las transiciones adicionales pueden alargar la partida.

Las rondas con un único clasificado serán más cortas.

### 8.4. Medidas de equilibrio

- Variar las categorías de preguntas.
- Priorizar preguntas accesibles.
- Evitar ventajas por velocidad de respuesta.
- Alternar diferentes tipos de minijuegos.
- Evitar eliminaciones permanentes.
- Mantener tiempos de espera reducidos.
- No permitir sabotajes de espectadores inicialmente.
- Distribuir equitativamente las posiciones iniciales.
- Evitar preguntas ambiguas.

### 8.5. Casos especiales pendientes

- Empates en minijuegos.
- Eliminación simultánea de todos los participantes.
- Desconexión de un jugador.
- Desconexión del anfitrión.
- Jugadores inactivos.
- Agotamiento del banco de preguntas.
- Posible ventaja del anfitrión por latencia.
- Clasificación de un único jugador en la ronda final.

## 9. Dirección artística

### 9.1. Estilo visual

- 3D low poly.
- Estética caricaturesca.
- Colores planos.
- Geometrías sencillas.
- Pocas texturas.
- Materiales reutilizables.
- Iluminación teatral.
- Apariencia de concurso televisivo.

La estética debe reducir el tiempo dedicado al modelado y facilitar la creación de contenido.

### 9.2. Plató principal

El plató incluirá:

- Cuatro posiciones para concursantes.
- Cuatro trampillas.
- Pantalla gigante.
- Marcador de puntuaciones.
- Temporizador.
- Focos de iluminación.
- Zona central para minijuegos.
- Elementos decorativos televisivos.
- Espacio de celebración para el ganador.

### 9.3. Personajes

Se utilizará inicialmente un único modelo base con cuatro variantes de color.

Colores provisionales:

- Azul.
- Rojo.
- Verde.
- Amarillo.

Animaciones necesarias:

- Reposo.
- Caminar.
- Correr.
- Saltar.
- Caer.
- Celebrar.

No se desarrollará un sistema avanzado de personalización en el MVP.

### 9.4. Presentador

El presentador será responsable de:

- Introducir el concurso.
- Anunciar las preguntas.
- Revelar las respuestas.
- Presentar los minijuegos.
- Anunciar los ganadores.
- Realizar comentarios humorísticos.

Opciones pendientes de decidir:

- Personaje 3D.
- Voz pregrabada.
- Presentador virtual en una pantalla.
- Textos acompañados de sonidos.

### 9.5. Sonido

- Música de menú.
- Música de concurso.
- Música de tensión.
- Cuenta atrás.
- Respuesta correcta.
- Respuesta incorrecta.
- Apertura de trampillas.
- Aplausos.
- Abucheos.
- Victoria.
- Derrota.

### 9.6. Componente friendslop

- Caídas cómicas.
- Celebraciones exageradas.
- Respuestas absurdas.
- Reacciones del presentador.
- Situaciones inesperadas durante los minijuegos.
- Interacciones entre amigos.
- Premios televisivos ridículos.

Las físicas ragdoll avanzadas y las repeticiones automáticas quedan fuera del MVP.

## 10. Tecnologías

### 10.1. Stack tecnológico

| Tecnología | Función | Prioridad |
|---|---|---|
| Unity 6 LTS | Motor de desarrollo | P0 |
| C# | Programación | P0 |
| URP | Renderizado 3D | P0 |
| Netcode for GameObjects | Multijugador | P0 |
| Unity Transport | Comunicación de red | P0 |
| Multiplayer Services SDK | Sesiones y Relay | P0 |
| Unity Authentication | Identificación anónima | P0 |
| Input System | Controles | P0 |
| TextMeshPro | Interfaz | P0 |
| Unity Physics | Colisiones y físicas | P0 |
| JSON | Banco de preguntas | P0 |
| Git | Control de versiones | P0 |
| GitHub | Repositorio | P0 |
| Blender | Edición de modelos | P1 |
| Cinemachine | Gestión de cámaras | P1 |
| Mixamo | Animaciones | P1 |

Las versiones concretas de los paquetes deberán comprobarse antes de configurar el proyecto.

### 10.2. Recursos externos

- Kenney: https://kenney.nl/assets
- Quaternius: https://quaternius.com/
- Poly Pizza: https://poly.pizza/
- Mixamo: https://www.mixamo.com/
- Unity Asset Store: https://assetstore.unity.com/

Se priorizarán recursos gratuitos con licencias compatibles con el proyecto.

### 10.3. Tecnologías descartadas inicialmente

- Servidores dedicados.
- Azure.
- Docker.
- Kubernetes.
- Bases de datos externas.
- Backend personalizado.
- Matchmaking público.
- Chat de voz integrado.
- Sistemas de monetización.
- Sistemas antitrampas avanzados.

## 11. Arquitectura multijugador

### 11.1. Modelo de conexión

Se utilizará una arquitectura Host-Client.

Un jugador crea la partida y actúa como anfitrión.

Los demás jugadores se conectan mediante un código privado utilizando Unity Multiplayer Services y Relay.

```mermaid
flowchart TD
    A[Jugador 1 - Host]
    B[Jugador 2 - Cliente]
    C[Jugador 3 - Cliente]
    D[Jugador 4 - Cliente]

    A <--> E[Unity Relay]
    B <--> E
    C <--> E
    D <--> E

    A --> F[Lógica autoritativa]
    F --> G[Preguntas]
    F --> H[Minijuegos]
    F --> I[Puntuaciones]
    F --> J[Estado de partida]
```

### 11.2. Responsabilidades del anfitrión

- Seleccionar preguntas.
- Validar respuestas.
- Gestionar temporizadores.
- Seleccionar minijuegos.
- Validar eventos relevantes de los minijuegos.
- Determinar eliminaciones.
- Asignar puntos.
- Gestionar cambios de escena.
- Determinar el ganador.
- Sincronizar el estado del concurso.

### 11.3. Responsabilidades de los clientes

- Capturar controles.
- Enviar respuestas.
- Enviar acciones del jugador.
- Mostrar la interfaz.
- Renderizar el escenario.
- Reproducir animaciones y sonidos.
- Recibir actualizaciones del anfitrión.

### 11.4. Limitaciones

- El anfitrión debe permanecer conectado.
- No se contempla migración de anfitrión.
- No se garantiza protección contra trampas.
- El funcionamiento online dependerá de Unity Gaming Services.
- La desconexión del anfitrión finalizará la partida en el MVP.

## 12. Arquitectura de software

### 12.1. Componentes

| Componente | Responsabilidad |
|---|---|
| GameManager | Ciclo completo del concurso |
| NetworkSessionManager | Conexiones y sesiones |
| LobbyManager | Sala de espera |
| QuestionManager | Selección y validación de preguntas |
| QuestionDatabase | Carga de preguntas JSON |
| RoundManager | Gestión de rondas |
| MinigameManager | Selección y ejecución de minijuegos |
| ScoreManager | Puntuación y victoria |
| PlayerController | Movimiento del personaje |
| PlayerState | Estado del concursante |
| SpectatorController | Modo espectador |
| TrapdoorController | Apertura de trampillas |
| UIManager | Gestión de interfaces |
| AudioManager | Música y efectos |
| CameraManager | Cámaras del concurso |

### 12.2. Máquina de estados

```mermaid
stateDiagram-v2
    [*] --> MainMenu
    MainMenu --> Lobby
    Lobby --> GameIntro
    GameIntro --> Question
    Question --> AnswerReveal
    AnswerReveal --> Question: Ningún acierto
    AnswerReveal --> RoundResult: Un acierto
    AnswerReveal --> MinigameIntro: Varios aciertos
    MinigameIntro --> Minigame
    Minigame --> RoundResult
    RoundResult --> Question: Sin ganador final
    RoundResult --> GameOver: Victoria
    GameOver --> Lobby: Volver a jugar
    GameOver --> MainMenu
```

### 12.3. Estructura del proyecto

```text
Assets/
├── Art/
│   ├── Characters/
│   ├── Environment/
│   ├── Materials/
│   ├── Animations/
│   └── UI/
├── Audio/
│   ├── Music/
│   └── SFX/
├── Data/
│   └── Questions/
├── Prefabs/
│   ├── Players/
│   ├── Environment/
│   ├── Minigames/
│   └── UI/
├── Scenes/
│   ├── MainMenu
│   ├── Lobby
│   ├── GameShow
│   └── Minigames/
├── Scripts/
│   ├── Core/
│   ├── Networking/
│   ├── Players/
│   ├── Questions/
│   ├── Minigames/
│   ├── Spectators/
│   └── UI/
├── Settings/
└── Tests/

Docs/
├── GDD.md
├── Architecture.md
├── Testing.md
└── Changelog.md

README.md
.gitignore
```

Se valorará utilizar un único escenario modular para los minijuegos en lugar de cargar escenas independientes, dependiendo de la implementación multijugador.

## 13. Controles

Configuración provisional para teclado y ratón.

| Acción | Control |
|---|---|
| Movimiento | WASD |
| Saltar | Espacio |
| Cámara | Ratón |
| Interactuar | E |
| Confirmar respuesta | Enter |
| Seleccionar respuesta A | 1 |
| Seleccionar respuesta B | 2 |
| Seleccionar respuesta C | 3 |
| Seleccionar respuesta D | 4 |
| Cambiar cámara de espectador | Q / E |
| Menú de pausa | Escape |

La compatibilidad con mando queda pendiente de valorar.

## 14. Interfaces

### 14.1. Menú principal

- Crear partida.
- Unirse a partida.
- Ajustes.
- Salir.

### 14.2. Sala de espera

- Código de sala.
- Lista de participantes.
- Nombre de cada jugador.
- Color del personaje.
- Estado de conexión.
- Botón para iniciar partida.
- Botón para abandonar.

### 14.3. Pantalla de preguntas

- Enunciado.
- Categoría.
- Opciones de respuesta.
- Campo de texto.
- Temporizador.
- Estado de confirmación.
- Marcador general.

### 14.4. Presentación del minijuego

- Nombre del minijuego.
- Instrucciones.
- Jugadores clasificados.
- Cuenta atrás.

### 14.5. HUD del minijuego

- Temporizador.
- Jugadores restantes.
- Puntuación específica.
- Objetivo del minijuego.

### 14.6. Modo espectador

- Jugador observado.
- Controles de cámara.
- Jugadores restantes.
- Tiempo restante.

### 14.7. Resultados de ronda

- Respuesta correcta.
- Ganador del minijuego.
- Punto conseguido.
- Clasificación actualizada.

### 14.8. Pantalla final

- Ganador del concurso.
- Clasificación final.
- Preguntas acertadas.
- Minijuegos ganados.
- Volver a jugar.
- Regresar al menú.

## 15. Plan de desarrollo

### Día 1 - Preparación

- [ ] Crear proyecto Unity.
- [ ] Configurar URP.
- [ ] Crear repositorio GitHub.
- [ ] Configurar .gitignore.
- [ ] Importar recursos básicos.
- [ ] Crear personaje provisional.
- [ ] Implementar movimiento.
- [ ] Implementar salto.
- [ ] Configurar cámara.

### Día 2 - Multijugador

- [ ] Configurar Netcode for GameObjects.
- [ ] Configurar Unity Transport.
- [ ] Configurar Authentication.
- [ ] Configurar Multiplayer Services.
- [ ] Crear salas privadas.
- [ ] Unirse mediante código.
- [ ] Sincronizar personajes.
- [ ] Probar conexión con cuatro jugadores.

### Día 3 - Sistema de preguntas

- [ ] Definir estructura JSON.
- [ ] Crear banco inicial de preguntas.
- [ ] Implementar selección aleatoria.
- [ ] Implementar tipo test.
- [ ] Implementar completar palabra.
- [ ] Implementar verdadero o falso.
- [ ] Implementar anagramas.
- [ ] Implementar temporizador.
- [ ] Validar respuestas en el anfitrión.

### Día 4 - Sistema del concurso

- [ ] Crear plató provisional.
- [ ] Crear posiciones de concursantes.
- [ ] Implementar trampillas.
- [ ] Implementar clasificación.
- [ ] Implementar modo espectador.
- [ ] Implementar puntuaciones.
- [ ] Implementar máquina de estados.
- [ ] Gestionar rondas sin clasificados.
- [ ] Gestionar rondas con un clasificado.

### Día 5 - Minijuegos principales

- [ ] Implementar barra giratoria.
- [ ] Implementar suelo de colores.
- [ ] Sincronizar obstáculos.
- [ ] Gestionar eliminaciones.
- [ ] Determinar ganadores.
- [ ] Probar con dos, tres y cuatro jugadores.

### Día 6 - Minijuegos adicionales

- [ ] Implementar recogida de monedas.
- [ ] Implementar lluvia de objetos.
- [ ] Crear selector de minijuegos.
- [ ] Gestionar empates.
- [ ] Añadir instrucciones.

Si existen retrasos, se dedicará este día a estabilizar los minijuegos principales.

### Día 7 - Integración

- [ ] Integrar preguntas y minijuegos.
- [ ] Sincronizar cambios de estado.
- [ ] Implementar regreso al plató.
- [ ] Implementar victoria al alcanzar cinco puntos.
- [ ] Implementar reinicio de partida.
- [ ] Probar concursos completos.

### Día 8 - Apartado audiovisual

- [ ] Mejorar el plató.
- [ ] Añadir iluminación.
- [ ] Importar modelos definitivos.
- [ ] Añadir animaciones.
- [ ] Mejorar interfaz.
- [ ] Añadir música.
- [ ] Añadir efectos sonoros.
- [ ] Añadir celebraciones.

### Día 9 - Pruebas

- [ ] Probar partidas de dos jugadores.
- [ ] Probar partidas de tres jugadores.
- [ ] Probar partidas de cuatro jugadores.
- [ ] Comprobar latencia.
- [ ] Comprobar desconexiones.
- [ ] Comprobar puntuaciones.
- [ ] Comprobar temporizadores.
- [ ] Revisar preguntas.
- [ ] Ajustar dificultad.
- [ ] Corregir errores.

### Día 10 - Entrega

- [ ] Generar compilación para Windows.
- [ ] Revisar rendimiento.
- [ ] Eliminar errores críticos.
- [ ] Completar README.
- [ ] Completar documentación.
- [ ] Preparar demostración.
- [ ] Preparar presentación.
- [ ] Crear versión de entrega en GitHub.

### Día 11 - Margen de seguridad

- [ ] Corregir errores pendientes.
- [ ] Mejorar detalles visuales.
- [ ] Añadir contenido opcional.
- [ ] Verificar compilación definitiva.

## 16. Alcance del MVP

### 16.1. Requisitos obligatorios

- [ ] Multijugador online de dos a cuatro jugadores.
- [ ] Creación de salas privadas.
- [ ] Conexión mediante código.
- [ ] Plató televisivo 3D.
- [ ] Personajes low poly.
- [ ] Preguntas simultáneas.
- [ ] Cuatro modalidades de preguntas.
- [ ] Banco de preguntas.
- [ ] Trampillas funcionales.
- [ ] Modo espectador.
- [ ] Dos minijuegos funcionales como mínimo.
- [ ] Sistema de puntuación.
- [ ] Victoria al conseguir cinco puntos.
- [ ] Reinicio de partida.
- [ ] Compilación ejecutable para Windows.

### 16.2. Requisitos deseables

- [ ] Cuatro minijuegos.
- [ ] Presentador virtual.
- [ ] Animaciones de celebración.
- [ ] Efectos sonoros variados.
- [ ] Ajustes de partida.
- [ ] Estadísticas finales.
- [ ] Interacciones de espectadores.
- [ ] Soporte para mando.

### 16.3. Fuera del alcance inicial

- Matchmaking público.
- Servidores dedicados.
- Chat de voz integrado.
- Personalización avanzada.
- Sistema de progresión.
- Clasificaciones globales.
- Logros.
- Tienda.
- Cosméticos desbloqueables.
- Tableros al estilo Mario Party.
- Físicas ragdoll complejas.
- Migración de anfitrión.
- Modalidades cooperativas avanzadas.
- Lanzamiento comercial en Steam.

## 17. Plan de pruebas

| Prueba | Resultado esperado |
|---|---|
| Crear sala | Se genera un código válido |
| Unirse a sala | El jugador aparece en el lobby |
| Sala completa | No admite más de cuatro jugadores |
| Respuesta correcta | El jugador se clasifica |
| Respuesta incorrecta | Se abre la trampilla |
| Tiempo agotado | Se considera respuesta incorrecta |
| Ningún acierto | Comienza otra pregunta |
| Un único acierto | Se asigna un punto |
| Varios aciertos | Comienza un minijuego |
| Ganar minijuego | Se asigna un único punto |
| Fallar pregunta | Se activa el modo espectador |
| Finalizar ronda | Todos regresan al plató |
| Alcanzar cinco puntos | Finaliza el concurso |
| Reiniciar partida | Se reinician las puntuaciones |
| Desconexión del host | Se informa y finaliza la sesión |

También se comprobará que todos los clientes visualicen las mismas puntuaciones y estados de partida.

## 18. Riesgos

| Riesgo | Nivel | Medida |
|---|---|---|
| Complejidad multijugador | Alto | Implementar desde el principio |
| Falta de tiempo | Alto | Reducir número de minijuegos |
| Desincronización de físicas | Alto | Autoridad del anfitrión |
| Dependencia de servicios online | Medio | Probar conexiones desde el día 2 |
| Preguntas ambiguas | Medio | Revisar el banco de preguntas |
| Partidas demasiado largas | Medio | Limitar temporizadores |
| Espera de espectadores | Medio | Minijuegos cortos |
| Empates | Medio | Definir desempates |
| Modelado 3D | Bajo | Reutilizar recursos existentes |
| Exceso de funcionalidades | Alto | Respetar prioridades P0, P1 y P2 |

## 19. Criterios de éxito

El proyecto se considerará funcional cuando:

- Cuatro jugadores puedan conectarse desde distintos equipos.
- Sea posible completar un concurso sin errores críticos.
- Las respuestas se validen correctamente.
- Los jugadores eliminados puedan observar el minijuego.
- Todos los clientes compartan el mismo estado de partida.
- Existan al menos dos minijuegos completos.
- La puntuación se actualice correctamente.
- El concurso finalice al alcanzar cinco puntos.
- Sea posible comenzar una nueva partida.
- Exista una compilación ejecutable para Windows.

## 20. Decisiones pendientes

- [ ] Nombre definitivo del videojuego.
- [ ] Identidad visual.
- [ ] Estética concreta del plató.
- [ ] Diseño de los personajes.
- [ ] Tipo de presentador.
- [ ] Personalidad del presentador.
- [ ] Sistema de movimiento.
- [ ] Uso de físicas cómicas.
- [ ] Modalidades de preguntas definitivas.
- [ ] Categorías de preguntas.
- [ ] Minijuegos definitivos.
- [ ] Número definitivo de puntos para ganar.
- [ ] Tiempo por pregunta.
- [ ] Duración de los minijuegos.
- [ ] Regla para un único jugador clasificado.
- [ ] Sistema de desempates.
- [ ] Interacciones de espectadores.
- [ ] Modalidades adicionales para la entrega.
- [ ] Compatibilidad con mandos.
- [ ] Posible modo multijugador local.
- [ ] Uso de escenarios independientes o modulares.

## 21. Supuestos y limitaciones

- El desarrollo dispone de aproximadamente 10-11 días.
- Se utilizarán recursos artísticos existentes.
- El motor elegido provisionalmente es Unity.
- El multijugador utilizará una arquitectura Host-Client.
- No se desarrollará infraestructura propia.
- El objetivo principal es una entrega académica.
- El balance todavía no ha sido validado mediante pruebas reales.
- El calendario depende de la experiencia y disponibilidad del equipo.
- El número de minijuegos podrá reducirse si existen retrasos.
- Las decisiones de este documento son provisionales y estarán sujetas a iteraciones.

## 22. Historial de versiones

| Versión | Cambios |
|---|---|
| 0.1 | Concepto inicial, reglas, preguntas, minijuegos, arquitectura, tecnologías y planificación. |

Las siguientes versiones incorporarán las decisiones de diseño,
los cambios de alcance y los resultados de las pruebas.