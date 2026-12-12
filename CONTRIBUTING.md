# Guía para Daniel, Marcos y Binhao

El punto de encuentro es [PaxuitoGIT/dont-fall](https://github.com/PaxuitoGIT/dont-fall). Cada mejora se prepara en una rama y se revisa mediante un pull request dirigido a `main`.

## 1. Prepara tu copia

**Daniel y Marcos.** Aceptad primero la invitación al repositorio privado. Desde GitHub, pulsad [Fork](https://github.com/PaxuitoGIT/dont-fall/fork), elegid vuestra cuenta personal y conservad el nombre `dont-fall`. Cada uno ejecuta estos comandos una vez, sustituyendo TU_USUARIO por su usuario de GitHub.

```sh
git clone https://github.com/TU_USUARIO/dont-fall.git
cd dont-fall
git remote add upstream https://github.com/PaxuitoGIT/dont-fall.git
git remote -v
```

En tu copia, `origin` apunta a tu fork y `upstream` al proyecto grupal. Si ya tenías una copia, comprueba los remotos antes de añadirlos. Los [forks privados](https://docs.github.com/en/pull-requests/reference/forks) requieren acceso al original.

**Binhao.** Conserva tu clon actual. Tu `origin` ya apunta al proyecto grupal. Para los comandos de lectura de la sección 3, sustituye `upstream` por `origin`. Publica tus cambios en una rama propia y abre igualmente un PR. Este flujo también sirve para un colaborador si GitHub le impide crear un fork.

## 2. Prueba la base antes de tocar nada

Instala Git y Node.js 24. Abre la carpeta del proyecto en tu editor. En Windows puedes sustituir `npm` por `npm.cmd` si PowerShell bloquea los scripts.

```sh
npm ci
npm run build
npm start
```

Abre [el juego local](http://127.0.0.1:3173), crea una sala y entra desde una segunda ventana con el código. Para practicar a solas añade a Pixel. En los filtros puedes elegir la pregunta de ensayo de Australia. Con dos aciertos deberíais ver el mismo minijuego y el mismo marcador. Para parar el servidor pulsa Ctrl+C.

### Si trabajas con un agente

Abre el repositorio completo. Si tu herramienta no lee [AGENTS.md](AGENTS.md) automáticamente, incluye este mensaje y sustituye los corchetes.

> Soy [nombre]. Lee AGENTS.md, el relevo enlazado y CONTRIBUTING.md. Mi tarea es [mejora concreta]. Comprueba mis remotos y la rama, identifica el requisito y explícame cómo reproducir el comportamiento actual. Implementa un cambio pequeño en una rama propia, prueba el resultado y prepara la evidencia para el Checkpoint 3. Explícame lo que debo revisar antes de abrir el PR.

El [relevo del equipo](.claude/handoffs/2026-12-12-224110-first-playable.md) propone tres tareas independientes para repartir. Acordad quién se encarga de cada una y comprobad los [PR abiertos](https://github.com/PaxuitoGIT/dont-fall/pulls) para evitar duplicar cambios.

## 3. Una rama por mejora

Empieza con el directorio limpio. Cambia `codex/host-transfer` por un nombre corto que describa tu tarea. Puedes crear la rama directamente desde el último estado compartido aunque el `main` de tu fork vaya por detrás.

```sh
git status -sb
git fetch upstream
git switch --no-track -c codex/host-transfer upstream/main
```

Haz el cambio y añade una prueba. Si cambias el cliente, vuelve a compilar antes de jugar. Consulta [las pruebas de navegador](README.md#verify) para instalar Chromium en Linux.

```sh
npm run check
npm test
npm run build
npm run smoke
```

## 4. Abre el pull request

Ejemplo para una mejora del relevo de anfitrión. Ajusta las rutas y el mensaje al cambio real.

```sh
git add -- server/room.js test/room.test.js
git diff --cached
git commit -m "fix: keep the room active after host departure"
git push -u origin HEAD
```

En [Pull requests](https://github.com/PaxuitoGIT/dont-fall/compare) elige **compare across forks** si trabajas desde tu cuenta. Como destino selecciona **PaxuitoGIT/dont-fall → main** y como origen **tu fork → tu rama**. Comprueba los archivos incluidos y completa la plantilla. Puedes abrir el PR en borrador mientras lo preparas.

Pide a otro compañero que pruebe el cambio y revise el resultado de **Game checks → verify**. Si algo falla, corrígelo en la misma rama y ejecuta `git push`. El PR se actualiza. Si hay conflictos, desde la rama de trabajo limpia ejecuta `git fetch upstream` y después `git merge upstream/main`. Resuelve los archivos con el autor del cambio, repite las pruebas y publica la resolución en esa misma rama.

Tras la revisión, fusionad el PR en GitHub. Para la siguiente mejora, volved al paso 3 con otro nombre de rama. La revisión es un acuerdo de equipo. GitHub no bloquea técnicamente los envíos directos a main en esta configuración.

## 5. Guarda evidencias útiles para clase

Relaciona la tarea con un [requisito](Docs/Requisitos.md) y un [caso de prueba](Docs/Pruebas.md). Indica en el PR qué propuso la IA, qué decidió el estudiante y qué ocurrió al probarlo. Conserva una captura o un registro con la revisión de Git cuando sea relevante. Los resultados de la primera versión están en [Testing.md](Docs/en/Testing.md).
