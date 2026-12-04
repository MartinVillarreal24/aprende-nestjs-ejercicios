# Ejercicios de Aprende NestJS

Este repositorio contiene los ejercicios del curso Aprende NestJS. Cada ejercicio es una carpeta con pruebas que fallan: tu trabajo es escribir el código que las hace pasar. La ayuda se va retirando a medida que avanzas:

- Secciones 1 a 6: la carpeta trae archivos a medio hacer; los completas.
- Secciones 7 a 20: la carpeta solo trae las pruebas; creas tú los archivos que importan, con los nombres que indica la lección.
- Sección 21: solo las pruebas. En los proyectos guiados generas la aplicación completa con `nest new` dentro de la carpeta del reto, y las pruebas solo le hacen peticiones HTTP.

## Requisitos

- Node.js 22.12 o superior. Recomendamos la versión LTS actual (Node 24).
- npm (viene con Node).
- Docker es opcional: los ejercicios nunca lo necesitan. Algunas lecciones te proponen probar un broker o un colector real (Redis, RabbitMQ, Mosquitto, NATS, Kafka, Jaeger); para eso está `compose.yaml`. Levanta solo el que pide la lección, por ejemplo `docker compose up -d redis`, y apágalo con `docker compose down`. Todos los puertos quedan en `127.0.0.1`, así que nadie de tu red puede conectarse.

Comprueba tu versión con `node --version`.

## Empezar

```bash
git clone https://github.com/MartinVillarreal24/aprende-nestjs-ejercicios.git
cd aprende-nestjs-ejercicios
npm install
```

Esto instala todo el repositorio. Si solo vas a hacer una sección, puedes instalar únicamente lo suyo (más lo común):

```bash
npm install --include-workspace-root -w 01-primeros-pasos
```

(cambia `01-primeros-pasos` por la carpeta de la sección). Sin `--include-workspace-root` npm no instalaría Nest ni Vitest.

## Hacer un ejercicio

Cada lección te dice el identificador del ejercicio (por ejemplo `hola-nest`). Ejecuta solo sus pruebas:

```bash
npm test -- hola-nest
```

Al principio fallarán, y está bien: el mensaje te explica qué se esperaba. Abre la carpeta del ejercicio (`<NN>-<sección>/<identificador>/`), escribe o completa los archivos que indica la lección y vuelve a ejecutar el comando hasta que todo pase. Para que las pruebas se repitan solas al guardar, usa `npm run test:watch -- hola-nest`.

No edites los archivos `*.spec.ts`: son las pruebas.

## Proyectos de la sección 21

Cada proyecto guiado es una aplicación completa. Dentro de la carpeta del reto, genera el proyecto con este nombre exacto, sin instalar dependencias (usa las de este repositorio):

```bash
cd 21-produccion-y-proyectos/proyecto-tienda
nest new proyecto --skip-install --skip-git --package-manager npm
```

No ejecutes `npm install` dentro de `proyecto/`: tendrías dos copias de Nest y la inyección de dependencias fallaría. Lo que necesitan los proyectos ya está en este repositorio, también `drizzle-kit`: genera las migraciones con `npx drizzle-kit generate` dentro de `proyecto/`. Las pruebas se ejecutan desde dentro de `proyecto/`, así que `migrate(db, { migrationsFolder: './drizzle' })` funciona como en la lección.

Las pruebas arrancan el `AppModule` de `proyecto/src/app.module.ts` y solo le hacen peticiones HTTP: puedes organizar el resto del código como quieras. Las pruebas propias que trae el proyecto generado no forman parte del reto.

## Soluciones

Dentro de cada ejercicio hay una carpeta `solution/` con los archivos resueltos, con los mismos nombres que los que tú escribes. Intenta resolverlo primero: te cuesta un rato, pero es la forma de aprender de verdad. Si te atascas, usa las tres pistas de la lección antes de mirar la solución, y cuando la mires, compárala con tu código y entiende por qué funciona.

## Si algo no funciona

- `npm install` falla o las pruebas no arrancan: revisa que tu versión de Node cumpla los requisitos.
- Hay muchas pruebas fallando que no son del ejercicio: pasa el identificador (`npm test -- <identificador>`) para ejecutar solo las de ese ejercicio.
