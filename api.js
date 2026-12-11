// ===== API: escenario anime de fondo para la cabecera =====
// Pide una escena al azar a AniBG (https://anibg.com/developers/),
// elige la versión de día, atardecer o noche según la hora de quien visita
// y la pone de fondo detrás del minijuego. No necesita clave.

const URL_ESCENARIO = "https://anibg.com/api/v1/random";
const ESPERA_MAXIMA = 8000; // milisegundos antes de rendirse

// ===== EL HUECO: la línea de texto que dice qué escenario se ve =====
const cabeceraEscenario = document.querySelector("header");
const hueco = document.getElementById("escenario");
cabeceraEscenario.append(hueco); // lo mete en la cabecera, arriba a la izquierda
Object.assign(hueco.style, {
  position: "absolute",
  top: "1.5rem",
  left: "1.5rem",
  zIndex: "1",
  maxWidth: "45%",
  margin: "0",
  color: "var(--texto-suave)",
  fontSize: ".85rem",
  textAlign: "left",
});
// En el móvil, debajo del marcador y en una sola línea, para que no se monten
if (window.innerWidth < 640) {
  Object.assign(hueco.style, {
    top: "3rem",
    right: "1.5rem",
    maxWidth: "none",
    fontSize: ".75rem",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  });
}
hueco.setAttribute("role", "status");

// ===== MOMENTO DEL DÍA: día, atardecer o noche según la hora local =====
function momentoDelDia() {
  const hora = new Date().getHours();
  if (hora >= 7 && hora < 18) return "day";
  if (hora >= 18 && hora < 21) return "sunset";
  return "night";
}
const NOMBRES = { day: "de día", sunset: "al atardecer", night: "de noche" };

// ===== CARGAR LA IMAGEN ANTES DE PONERLA, para que no parpadee =====
function precargar(direccion) {
  return new Promise((resolver, fallar) => {
    const imagen = new Image();
    imagen.onload = resolver;
    imagen.onerror = fallar;
    imagen.src = direccion;
  });
}

// ===== PEDIR EL DATO, ELEGIR LA IMAGEN Y PINTARLA =====
async function cargarEscenario() {
  hueco.textContent = "Cargando escenario…";
  const cancelar = new AbortController();
  const reloj = setTimeout(() => cancelar.abort(), ESPERA_MAXIMA);

  try {
    // 1. Pedir la URL
    const respuesta = await fetch(URL_ESCENARIO, { signal: cancelar.signal });
    if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);

    // 2. Leer el JSON y quedarnos con la escena
    const { scene } = await respuesta.json();
    const momento = momentoDelDia();
    const imagen = scene.images.find((foto) => foto.time === momento) || scene.image;

    // 3. Versión ligera en pantallas normales, grande en pantallas anchas
    const direccion = window.innerWidth > 1400 ? imagen.url : imagen.preview || imagen.url;
    await precargar(direccion);

    // 4. Pintarla de fondo, con un velo oscuro para que el texto se siga leyendo
    cabeceraEscenario.style.background =
      `linear-gradient(rgba(21, 10, 40, .55), rgba(21, 10, 40, .85)), url("${direccion}") center / cover no-repeat`;
    hueco.textContent = `Escenario: ${scene.title}, ${NOMBRES[imagen.time] || ""} · AniBG`;
  } catch (error) {
    // Si falla, se queda el cielo de estrellas de siempre y se avisa con calma
    console.warn("No se pudo cargar el escenario:", error);
    hueco.textContent = "No se ha podido cargar el escenario. Se queda el cielo de siempre.";
  } finally {
    clearTimeout(reloj);
  }
}

cargarEscenario();
