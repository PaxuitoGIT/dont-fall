# Don't Fall! · Guía de arte y selección de minijuegos

**Versión 1.0 · 12 de diciembre de 2026**  
[Diseño del juego](../GDD.md) · [Instrucciones de generación](Prompts-v0.4.md) · [Capturas reales](../en/Testing.md)

El dossier previo de siete páginas se conserva localmente en `output/pdf/Don-t-Fall-Referencias-v0.5.pdf`.

Las ilustraciones son referencias de preproducción. La dirección artística parte de la [pregunta aprobada](Referencia.md). Las seis láminas y los personajes han quedado aprobados. Se conservan las ilustraciones y se actualizan las reglas en los textos.

## Orden de implementación recomendado

La estimación presupone que los tres estudiantes ya comparten un sistema de movimiento y empujones en la sala. El orden depende del trabajo adicional de cada prueba y de la dificultad para que varios navegadores coincidan en el resultado. No hay mediciones de desarrollo todavía.

| Orden | Prueba | Mecánica que hay que añadir | Riesgo principal |
|---|---|---|---|
| 1 | Mercado a la fuga | Recoger monedas en una superficie plana y contar capturas | Adjudicar una moneda solo una vez |
| 2 | Plaza Neón | Leer símbolo, posición y reloj de cada fase | Garantizar casillas alcanzables |
| 3 | Lluvia de paquetes | Usar las mismas zonas y avisos para marcar impactos | Evitar patrones imposibles |
| 4 | Rey del parque | Reutilizar empujones y medir tiempo dentro de un círculo | Resolver bien el contacto simultáneo |
| 5 | Memoria musical | Crear y reproducir secuencias con botones de suelo | Sincronizar la secuencia visual y sonora |
| 6 | Hora punta | Desplazar vehículos en carriles y detectar cruces | Mantener huecos transitables |
| 7 | Puerto Grúa | Coordinar una barra giratoria con la altura del salto | Desfase entre colisión y animación |
| 8 | Obra exprés | Girar módulos y comprobar si encajan en una cuadrícula | Evitar bloqueos o piezas irresolubles |
| 9 | Estallido en cadena | Propagar confeti entre regalos y coberturas | Resolver todas las cadenas del mismo instante |
| 10 | Salto de altura | Encadenar saltos, planchas y aterrizajes en altura | Sincronizar plataformas, cámara y meta |
| 11 | Vuelo rasante | Pilotar un helicóptero con el ratón esquivando proyectiles desde el helipuerto | Latencia del puntero y colisiones justas |
| 12 | Suelo en obras | Baldosas que caen tras ser pisadas (estilo *TNT Run*) | Sincronizar desapariciones y evitar trampas de red |
| 13 | Bomba de confeti | Patata caliente: pasar el paquete chispeante antes de que estalle | Cooldown de pase para evitar intercambios instantáneos |
| 14 | Alarma de incendios | Apuntar con el ratón a ventanas en llamas aleatorias (estilo matatopos) | Adjudicar cada incendio apagado una sola vez |

**Alcance de entrega.** Probar Mercado a la fuga y Plaza Neón con 2, 3 y 4 jugadores antes de ampliar. Los lanzamientos de objetos en el mercado se añaden después de validar la recogida. Si queda margen, continuar con Lluvia de paquetes y Rey del parque. La ruleta del concurso seguirá eligiendo al azar entre las pruebas ya disponibles.

## Dos propuestas nuevas

### Obra exprés

> «¡Que no sobre ni un balcón!»

Cada concursante tiene un solar del mismo tamaño y recibe la misma serie de edificios de dos o tres módulos. Camina hasta el módulo, empújalo una casilla y usa la tecla de acción para rotarlo un cuarto de vuelta. Una silueta punteada indica su destino. Si una pared impide moverlo, mantener la acción devuelve la pieza a su posición inicial. Un encaje válido enciende las ventanas y libera la siguiente parcela.

- Cámara alta compartida y parcelas separadas para 2, 3 o 4 participantes. El trazado debe permitir resolver todas las piezas desde la salida.
- En 24 s gana quien complete más edificios. Si hay empate, se entrega la misma pieza adicional a los finalistas. Si la colocan en el mismo paso del servidor, se repite con otra.
- Para un prototipo bastan tres siluetas prediseñadas. Se puede desactivar el contacto entre solares para impedir bloqueos.

### Estallido en cadena

> «¡El regalo era para el de al lado!»

Los concursantes recorren pasillos entre cajas en el distrito de almacenes. Con la tecla de acción dejan un regalo de fiesta en la casilla que ocupan. Una cuenta atrás y las líneas en el suelo avisan de los pasillos que cubrirá el confeti. Las cajas cortan el recorrido, mientras que los regalos alcanzados activan su propia ráfaga. Quien recibe confeti queda fuera de esa prueba.

- Un regalo activo por participante, recorridos iniciales equivalentes y al menos dos salidas por puesto. Vista alta que permita leer las líneas antes de moverse.
- El servidor calcula todos los efectos del mismo instante antes de evaluar quién sigue en pie. Si caen los últimos a la vez, se reinicia solo con ellos.
- En muerte súbita se anuncia qué coberturas irán desapareciendo en orden fijo. Se retiran por parejas opuestas. No hay modificadores aleatorios.

### Nuevas propuestas ligadas a la maqueta

- **Vuelo rasante.** Aprovecha el helipuerto de la torre noroeste. Cada participante controla un helicóptero de juguete siguiendo el cursor del ratón y esquiva proyectiles laterales o radiales cuya densidad sube con el reloj. Gana el último en pie.
- **Suelo en obras.** En la zona de andamios y azotea, cada losa pisada vibra y desaparece poco después (estilo *TNT Run*). Sin saltos dobles infinitos y con varias plantas si hace falta alargar la ronda. Gana el último en pie.
- **Bomba de confeti.** Variante urbana de la patata caliente. Quien porta el paquete chispeante corre ligeramente más rápido y lo traspasa al chocar o empujar a un rival (con inmunidad breve al receptor para evitar rebotes). Al explotar la mecha, cae por la trampilla. Gana el último en pie.
- **Alarma de incendios.** En la fachada junto al parque de bomberos se abren ventanas con llamas de forma aleatoria (estilo matatopos). Cada jugador apunta con el ratón y hace clic izquierdo para apagarlas con agua. El servidor adjudica cada llama una única vez; gana quien acumule más incendios apagados.

## Referencias de pantalla

Las láminas se leen de izquierda a derecha y de arriba abajo. Las escenas son independientes. Los nombres, marcadores y colores ilustran situaciones posibles en partidas distintas.

### El plató y la miniciudad

![El plató y la miniciudad](02-universo.png)

- **Cuatro esquinas.** Cada concursante tiene un atril y una trampilla. En medio, la maqueta anticipa dónde se disputará el punto.
- **Una ciudad de juguete.** Puente rojo, taxis y rascacielos dan escala. El mercado y la plaza son los dos distritos propuestos para empezar.
- **Los concursantes.** Siluetas compactas y expresiones exageradas. El peinado y el color ayudan a seguir al muñeco cuando la cámara se aleja.
- **El presentador.** Su pantalla cambia con cada reacción y las frases se acompañan de [sílabas del locutor B](audio/v0.6/robot-locutor.wav) sobre [música de concurso](audio/v1.0/gala-locutor-b.wav). El esmoquin y la pajarita de gala contrastan con sus comentarios sarcásticos.

### Del menú al podio

![Del menú al podio](01-concurso.png)

- **Menú principal.** Dos caminos para empezar. El anfitrión crea la sala y los demás introducen el código que les comparte.
- **Sala privada.** Las peanas indican dónde se aparece. Te puedes mover, saltar y empujar mientras esperas. Un hueco libre facilita reconocer si cabe otro amigo. Se puede empezar con dos.
- **Vestuario.** Nombre, color, peinado, cara y accesorios. El jugador comprueba el resultado en el modelo antes de pulsar «Listo».
- **Victoria.** El primero en sumar cinco puntos levanta la copa. Después llegan las estadísticas y premios. Una revancha conserva los avatares y reinicia el marcador.

### Una pregunta, todas las caras

![Una pregunta, todas las caras](pregunta-v0.3.png)

- **Primeros planos.** Dos, tres o cuatro retratos de los personajes comparten la pantalla. Su orden se mantiene durante la partida.
- **Decisión privada.** El jugador elige en su propio navegador. Mientras quede tiempo, nadie ve las respuestas de los demás.
- **Ocho formatos.** Test, huecos, verdadero o falso, anagramas, lógica visual, banderas, imágenes y operaciones. Se elige o se escribe.
- **Cierre común.** La referencia muestra 12 s. En el juego se usan 10 s para cualquier dificultad. Se cierra antes si confirman todos. El silencio cuenta como fallo.

### De la respuesta a la arena

![De la respuesta a la arena](03-emision.png)

- **El robot toma la palabra.** Daniel y Binhao eligen Canberra. Marcos responde Sídney. El robot comenta el error justo antes de abrir la trampilla.
- **La caída.** Vuelta al plano del plató. Marcos cae y pasa a la grada hasta la siguiente pregunta. Su marcador queda intacto.
- **La ruleta.** Si aciertan varios, se sortea una prueba disponible. Con un solo acierto se da el punto directo. Con cero, otra pregunta.
- **El viaje.** El distrito se ilumina y la cámara desciende a la maqueta. Los clasificados esperan la señal de salida.

### Cuatro pruebas para la maqueta

![Cuatro pruebas para la maqueta](04-distritos.png)

- **Plaza Neón.** Busca el símbolo anunciado antes de que el resto del suelo se hunda. En muerte súbita queda menos tiempo para llegar.
- **Puerto Grúa.** Salta la barra acolchada al recorrer el muelle. Sobrevive al resto. En el desempate, la grúa acelera.
- **Obra exprés.** Gira y empuja módulos de edificios hasta su parcela. Gana quien encaje más piezas. En empate, decide el siguiente encaje.
- **Estallido en cadena.** Activa un regalo y escóndete. El confeti avanza por los pasillos y activa otros regalos. Vence el último en pie.

### Otras rutas por la ciudad

![Otras rutas por la ciudad](05-calles.png)

- **Mercado a la fuga.** Recoge más monedas que los demás. Primera prueba prevista. Si hay empate, una moneda central decide el punto.
- **Lluvia de paquetes.** Las sombras avisan de cada entrega. Esquiva las cajas para quedar en pie. Los avisos se acortan en el desempate.
- **Hora punta.** Cruza la avenida aprovechando huecos entre taxis. Gana quien alcance primero la acera opuesta.
- **Salto de altura.** Llega a la última azotea combinando saltos y planchas. Los trampolines marcan el recorrido entre edificios.

### Cuando el público entra en juego

![Cuando el público entra en juego](06-espectaculo.png)

- **Rey del parque.** Suma segundos dentro del círculo. Un empujón desplaza al rival, que puede volver inmediatamente a disputar la zona.
- **Memoria musical.** Repite la secuencia del escenario. La última persona en completar las series sin equivocarse se lleva el punto.
- **La grada · confirmada.** Un tomate de goma en la diana hace reaccionar al presentador. Los espectadores participan sin alterar el resultado.
- **Muerte súbita · confirmada.** Solo continúan los empatados. Sube la dificultad de la misma prueba hasta que haya ganador. Sin eventos aleatorios.

## Criterios para trasladar el arte al juego

- Mantener la línea de visión de los personajes y los símbolos del suelo. Se pueden reducir ventanas, focos, vehículos y público antes de recortar la información jugable.
- Elegir una sola correspondencia de símbolo y color para toda la partida. En las imágenes de ambiente aparecen variaciones. Para Plaza Neón se propone estrella amarilla, triángulo verde, círculo rojo y cruz azul.
- El plano de llegada al muelle enseña una grúa de carga como elemento escénico. La vista de juego manda sobre la silueta y posición de la barra. Durante la prueba el eje debe verse en el centro.
- La ruleta ilustrada enseña tres ejemplos. En la versión jugable solo aparecen las pruebas implementadas y compatibles. La diana de la grada queda confirmada. El dossier conserva los dibujos y comentarios de la versión 0.5.
- Usar las láminas como referencia para construir modelos e interfaces independientes. No presentar el arte conceptual como evidencia de una partida real.
