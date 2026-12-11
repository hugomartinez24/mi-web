# mi-web · Web personal de marca de Hugo

Web personal de Hugo, aprendiz de desarrollo de videojuegos indie. Es una página estática hecha con HTML, CSS y JavaScript puros, sin frameworks ni proceso de compilación. La cabecera es un minijuego jugable.

**Web en directo:** https://hugomartinez24.github.io/mi-web/
<!-- REVISAR: abre el enlace y comprueba que carga. Si Pages no está activado, el enlace dará 404. -->

**Repositorio:** [hugomartinez24/mi-web](https://github.com/hugomartinez24/mi-web)

## Secciones

| Sección | Contenido |
|---|---|
| Cabecera | Nombre, frase y minijuego de la rana (moscas y serpientes) |
| Sobre mí | Quién soy y qué quiero ser |
| Lo que he hecho | Cuatro proyectos en tarjetas |
| Me gusta | Aficiones |
| Contacto | Pie de página con correo |
<!-- REVISAR: el correo sigue siendo de ejemplo (issue pendiente de contacto real). -->

## Árbol de ficheros

```
mi-web/
├── index.html   # Contenido y estructura de la página
├── style.css    # Aspecto: colores, tipografía, tarjetas y adaptación a móvil
├── script.js    # Minijuego de la cabecera: movimiento, colisiones, marcador y récord
├── .nojekyll    # Fichero vacío: desactiva Jekyll en GitHub Pages
└── README.md    # Este documento
```
<!-- REVISAR: borra la línea de .nojekyll si todavía no lo has creado. -->

## Decisiones de arquitectura

### 1. Sprites dibujados con texto en lugar de imágenes

- **Situación:** el minijuego necesita una rana, serpientes y moscas, con dos fotogramas cada una para animarlas.
- **Decisión:** cada sprite se define en `script.js` como una cuadrícula de letras, donde cada letra es un color. Al cargar la página se convierte en una imagen dentro de un `canvas`.
- **Consecuencia:** no hay ficheros de imagen que cargar, ni créditos de terceros, y cambiar un dibujo es editar texto. A cambio, los sprites son pequeños y de pocos colores, y no sirve para ilustraciones detalladas.

### 2. Récord guardado con localStorage en lugar de cookie o servidor

- **Situación:** el juego debe recordar el récord de cada visitante entre visitas. La web es estática y no tiene servidor ni base de datos.
- **Decisión:** el récord se guarda en `localStorage` del navegador, con la clave `record-rana`. La lectura y la escritura van dentro de `try/catch`.
- **Consecuencia:** funciona sin servidor y no viaja en cada petición, como haría una cookie. El récord es de cada navegador: no hay ranking global y se pierde si el usuario borra los datos. Si el navegador bloquea el almacenamiento, el juego funciona igual, pero sin guardar.

### 3. Ajustes del juego agrupados al principio de script.js

- **Situación:** la dificultad (salto, gravedad, velocidades, frecuencia de serpientes y moscas) se ajusta probando.
- **Decisión:** todos esos valores son constantes en un bloque `AJUSTES` al inicio del fichero.
- **Consecuencia:** cambiar la dificultad es tocar un número en un único sitio. Los valores no se pueden cambiar desde la página.

## Funciones extra

- Minijuego en la cabecera, con teclado, ratón y controles táctiles para móvil.
- Récord persistente por navegador.
- Mensaje final con cuántas moscas faltaron para el récord, o aviso si se ha igualado.
- El juego se pausa cuando la cabecera sale de la pantalla.

## Cómo se publica

- GitHub Pages, con **Deploy from a branch**: rama `main`, carpeta raíz (`/`).
- Se eligió `main` + raíz porque la web es estática y ya vive ahí. No hace falta rama `gh-pages` ni proceso de compilación.
- `.nojekyll` evita que Jekyll procese o ignore ficheros. Se publica exactamente lo que hay en el repositorio.
- Las rutas a `style.css` y `script.js` son relativas, sin `/` delante, para que funcionen bajo `/mi-web/`.
- Cada merge a `main` vuelve a publicar la web en uno o dos minutos. El estado del despliegue se ve en la pestaña **Actions**.

## Créditos de imágenes

La web no usa imágenes externas: todos los sprites están dibujados en código.
<!-- REVISAR: si style.css carga Google Fonts, añade aquí: "Tipografías Press Start 2P y Chakra Petch, de Google Fonts (licencia SIL Open Font License)". -->
