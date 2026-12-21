# Especificación de requisitos · Borrador web

Base de revisión del [GDD](GDD.md). Los requisitos recogen la experiencia solicitada y las soluciones provisionales para poder probarla. Los umbrales de calidad están sujetos al ensayo en los equipos de clase.

## Historias y aceptación

| ID | Como participante quiero… | Se acepta cuando… |
|---|---|---|
| RF-01 | Recibir una puntuación justa. | Una ronda resuelta entrega como máximo un punto, incluso al recibir dos veces el resultado. El primero en alcanzar 5 gana y el marcador queda bloqueado. |
| RF-02 | Invitar a mis amigos por código. | El creador inicia con 2 a 4 jugadores. Un código inexistente, una sala en curso o una quinta entrada devuelven un aviso. |
| RF-03 | Contestar en privado desde mi atril. | Todos ven la misma pregunta. Se puede seleccionar o escribir. Hasta la revelación, los demás solo ven el estado de confirmación. |
| RF-04 | Entender por qué caigo y volver a jugar. | Fallar o agotar el tiempo abre la trampilla. Se puede observar sin controlar la prueba y se recupera el puesto para la siguiente pregunta. |
| RF-05 | Ver la prueba que ha salido. | Con varios aciertos, todos ven una ruleta horizontal de tres cuadrantes (`4,2 s`) que recorre el catálogo y se detiene en el mismo resultado del servidor. La cámara encuadra el distrito antes de permitir acciones. |
| RF-06 | Competir en pruebas distintas. | Catorce zonas (`0..13`: Mercado a la fuga, Plaza Neón, Lluvia de paquetes, Puerto Grúa —que consolida Barrido municipal—, Hora punta, Rey del parque, Memoria musical, Obra exprés, Estallido en cadena, Salto de altura, Suelo en obras, Vuelo rasante, Bomba de confeti y Alarma de incendios) admiten 2, 3 o 4 clasificados. Las instrucciones y el inicio son comunes. Los símbolos y avisos se distinguen sin depender solo del color. |
| RF-07 | Pedir revancha. | Se conserva el grupo y se reinician puntos, participantes activos, respuestas y selección de preguntas. |
| RF-08 | Saber qué pasa al perder un compañero. | Tras perder la conexión, se reserva el puesto 12 segundos sin detener el reloj. El primer humano conectado asume el control. Salir explícitamente libera el puesto al instante. Con menos de dos jugadores al expirar la reserva durante la partida, se vuelve a la sala. |
| RF-09 | Ver las reacciones de todos. | Con 2, 3 o 4 participantes hay un primer plano por avatar, nombre, puntos, reloj y pregunta debajo. La revelación precede a la vista de las trampillas. |
| RF-10 | Resolver preguntas variadas. | El objetivo son 300 preguntas revisadas en castellano. Se pueden jugar test, huecos, verdadero o falso, anagramas, retos visuales, banderas, imágenes y operaciones. Un recurso ausente no penaliza al grupo. |
| RF-11 | Interactuar físicamente. | Entre las catorce pruebas hay saltos, choques, empujones, planchas, lanzamientos, turbo, bombas y control con ratón o toque directo (vuelo y disparo de agua en la fachada vertical) mediante clic izquierdo o botones táctiles por distrito en móvil horizontal. Cada zona explica sus acciones y ofrece un encuadre adecuado. |
| RF-12 | Reconocer al presentador. | El robot con cabeza de televisor y traje de gala presenta la pregunta y reacciona al resultado sin dar pistas. |
| RF-13 | Tener algo que hacer al caer. | La cámara y las reacciones son visuales. El fantasma puede apartar monedas o empujar cada 4 s en Mercado, salvo la moneda de prórroga. En los otros distritos dispone de acciones ilimitadas con recarga de 3 s. El servidor aplica recargas y escudos. Los empujones pueden influir en el resultado, sin conceder puntos ni cambiar el reloj directamente. |
| RF-14 | Personalizar mi avatar. | El vestuario muestra nombre, color, peinado, expresión y accesorios con previsualización. El aspecto elegido se mantiene en sala, ronda y revancha. No cambia la física. |
| RF-15 | Ver qué respondió cada persona. | Tras cerrar, todos ven simultáneamente las respuestas junto a sus autores, la solución y un comentario del robot. Si alguien no confirmó, figura «Sin respuesta». |
| RF-16 | Resolver un empate jugando. | Solo compiten los empatados en muerte súbita. Se disputan como máximo dos intentos en la misma prueba. Sin ganador, se cierra la ronda sin punto. |
| RF-17 | Jugar mientras espero. | Se puede correr, saltar y empujar en el plató. Al empezar, los avatares vuelven a los atriles sin conservar impulsos ni estadísticas de práctica. |
| RF-18 | Elegir el nivel del concurso. | Solo el anfitrión elige la dificultad antes de empezar. Todos ven el nivel elegido y reciben preguntas compatibles durante la partida. |
| RF-19 | Tener el mismo tiempo en las ocho modalidades. | El servidor abre un plazo de 10 s con la pregunta lista. Solo se adelanta la revelación si todos confirman antes. |
| RF-20 | Entender al robot con o sin sonido. | Cada intervención muestra el texto completo y usa sílabas electrónicas breves si el audio está activado. Ninguna pista depende del sonido. |
| RF-21 | Ver cómo ha jugado el grupo. | Después de la victoria se muestran estadísticas y premios calculados sobre el concurso. No cambian el ganador ni sobreviven a la revancha. |
| RF-22 | Elegir sobre qué jugar. | El anfitrión elige uno, varios o todos los 12 temas junto al nivel. El contador y la selección se actualizan para todos. Con 1–16 preguntas se avisa sin bloquear. Con cero se impide comenzar. El filtro elegido se conserva. |
| RF-23 | Alternar niveles en Mixta. | Se busca 50 % fácil, 30 % media y 20 % difícil. Se barajan bloques 5/3/2 cuando las preguntas disponibles lo permiten. Se agota el conjunto válido antes de barajar un nuevo ciclo. Evitar la repetición inmediata si hay otra opción. |
| RF-24 | Reconocer las fases por la música. | Se diferencian entrada sincronizada con el vuelo de cámara (`entrada.wav`, que se detiene al votar saltar la intro), menú, sala, pregunta, los 14 distritos (`mercado`, `neon` y `paquetes`), muerte súbita y victoria. La música y las intervenciones graves del robot se pueden silenciar y no impiden leer la pregunta. |

## Casos de uso

**CU-01 · Preparar el concurso.** El creador elige un nombre, crea sala y comparte el código. Los invitados introducen su nombre y código. Durante la espera pueden moverse. Cuando hay entre dos y cuatro, el anfitrión elige la dificultad y las temáticas, comprueba el contador e inicia. Si solo queda una plaza y llegan dos conexiones juntas, solo una entra. Con un participante, se espera.

**CU-02 · Resolver una pregunta.** Todos reciben el mismo plazo de 10 segundos. Se cierra al confirmar todos o agotarse el tiempo. Los envíos tardíos, duplicados o de otra ronda no sustituyen una respuesta aceptada. Con cero aciertos se vuelve a preguntar. Con uno se suma un punto directo, incluso si es el quinto. No se sortea una prueba. Con varios se inicia CU-03.

**CU-03 · Competir.** Tras la ruleta y la transición, el servidor habilita acciones de los clasificados. Si queda un superviviente se aplica RF-01. En empate se aplica RF-16 hasta obtener un único ganador o agotar dos intentos sin repartir el punto. No hay modificadores aleatorios. Al quinto punto se muestran el podio, los premios y las estadísticas. Se puede salir o preparar la revancha.

## Calidad y límites medibles

| ID | Criterio propuesto | Comprobación |
|---|---|---|
| RNF-01 | Acceso sin instalación de juego desde navegador de escritorio o móvil en horizontal. | Abrir la URL desde dos equipos o teléfonos en horizontal sin entorno de desarrollo y anotar navegador, versión y sistema. En móvil táctil en vertical se bloquea la vista hasta rotar a apaisado. |
| RNF-02 | Consistencia de la sesión. | En una partida de cuatro clientes no hay discrepancias de distrito, ganador o puntos al cerrar cada ronda. |
| RNF-03 | Fluidez en el equipo de demostración. | Medir una prueba completa con cuatro personajes. Objetivo de al menos 30 imágenes por segundo de media a 1280 × 720. |
| RNF-04 | Privacidad e independencia entre partidas. | Antes del cierre, los mensajes a otros clientes excluyen respuestas y solución. Una segunda sala no recibe eventos de la primera. |
| RNF-05 | Partidas breves. | Registrar duración, tiempo de espectador y reparto activo por tamaño de grupo. Objetivos de 5 a 15 minutos y aproximadamente 40/60, sujetos a validación. |
| RNF-06 | Juego accesible por internet y desde la red local. | Completar una ronda con dos equipos en redes distintas y repetir en una LAN sin conexión exterior, incluidos imagen, sonido y puntuación. |

[Pruebas asociadas](Pruebas.md)
