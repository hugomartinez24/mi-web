// ===== API: el tiempo ahora mismo en Valencia =====
// Pide el tiempo actual a Open-Meteo (https://open-meteo.com/) y lo pinta
// como una tarjeta retro en la sección "Sobre mí". No necesita clave.
// Uso gratuito no comercial.

const URL_TIEMPO =
  "https://api.open-meteo.com/v1/forecast?latitude=39.47&longitude=-0.38" +
  "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day" +
  "&timezone=Europe%2FMadrid";
const ESPERA_TIEMPO = 8000; // milisegundos antes de rendirse

// ===== ICONOS: cada letra es un cuadradito de color, como los sprites del juego =====
const PIXEL_TIEMPO = 5;
const COLORES_TIEMPO = {
  A: "#ffcb2e", // sol y rayo
  L: "#ece4ff", // luna
  W: "#ffffff", // nube
  G: "#b9a8dc", // sombra de la nube y niebla
  B: "#6ec3ff", // lluvia
};
const SOL = [
  "....A..A....",
  ".A........A.",
  "....AAAA....",
  "...AAAAAA...",
  "A.AAAAAAAA.A",
  "..AAAAAAAA..",
  "..AAAAAAAA..",
  "A.AAAAAAAA.A",
  "...AAAAAA...",
  "....AAAA....",
  ".A........A.",
  "....A..A....",
];
const LUNA = [
  "....LLLL....",
  "..LLLL......",
  ".LLLL.......",
  ".LLL........",
  "LLLL........",
  "LLLL........",
  "LLLL........",
  "LLLLL.......",
  ".LLLLL....L.",
  ".LLLLLLLLLL.",
  "..LLLLLLLL..",
  "....LLLL....",
];
const NUBE = [
  "....WWWW....",
  "...WWWWWW...",
  ".WWWWWWWWW..",
  "WWWWWWWWWWW.",
  "WWWWWWWWWWWW",
  "GGGGGGGGGGGG",
  ".GGGGGGGGGG.",
];
const GOTAS = ["..B...B...B.", ".B...B...B..", "............", "...B...B...."];
const COPOS = ["..W...W...W.", "............", "W...W...W...", "............"];
const RAYO = ["....AAA.....", "...AAA......", "..AAAAAA....", "....AAA.....", "...AA......."];
const NIEBLA = ["GGGGGGGGG...", "............", "..GGGGGGGGGG", "............", "GGGGGGGGGG.."];

// Cada icono es una lista de capas: [dibujo, fila donde empieza]
function capasDelIcono(codigo, esDeDia) {
  const astro = esDeDia ? SOL : LUNA;
  if (codigo === 0) return [[astro, 1]];
  if (codigo <= 2) return [[astro, 0], [NUBE, 7]];
  if (codigo === 3) return [[NUBE, 4]];
  if (codigo <= 48) return [[NIEBLA, 4], [NIEBLA, 9]];
  if (codigo <= 67 || (codigo >= 80 && codigo <= 82)) return [[NUBE, 2], [GOTAS, 10]];
  if (codigo <= 86) return [[NUBE, 2], [COPOS, 10]];
  return [[NUBE, 1], [RAYO, 8]];
}

function dibujarIcono(capas) {
  const icono = document.createElement("canvas");
  icono.width = 12 * PIXEL_TIEMPO;
  icono.height = 14 * PIXEL_TIEMPO;
  const pincel = icono.getContext("2d");
  capas.forEach(([filas, desde]) => filas.forEach((fila, y) => [...fila].forEach((letra, x) => {
    if (letra === ".") return;
    pincel.fillStyle = COLORES_TIEMPO[letra];
    pincel.fillRect(x * PIXEL_TIEMPO, (y + desde) * PIXEL_TIEMPO, PIXEL_TIEMPO, PIXEL_TIEMPO);
  })));
  icono.className = "tiempo-icono";
  icono.setAttribute("aria-hidden", "true");
  return icono;
}

// ===== TRADUCIR EL CÓDIGO DEL TIEMPO: la API da un número, nosotros lo decimos en palabras =====
function describirTiempo(codigo) {
  if (codigo === 0) return "Despejado";
  if (codigo <= 2) return "Algunas nubes";
  if (codigo === 3) return "Nublado";
  if (codigo <= 48) return "Niebla";
  if (codigo <= 57) return "Llovizna";
  if (codigo <= 67) return "Lluvia";
  if (codigo <= 77) return "Nieve";
  if (codigo <= 82) return "Chubascos";
  if (codigo <= 86) return "Chubascos de nieve";
  return "Tormenta";
}

// ===== EL HUECO: la tarjeta donde se pinta el tiempo =====
const huecoTiempo = document.getElementById("tiempo");
huecoTiempo.setAttribute("role", "status");

function crearTexto(etiqueta, clase, texto) {
  const pieza = document.createElement(etiqueta);
  pieza.className = clase;
  pieza.textContent = texto;
  return pieza;
}

// ===== PEDIR EL DATO Y PINTARLO =====
async function cargarTiempo() {
  huecoTiempo.className = "tiempo cargando";
  huecoTiempo.textContent = "Cargando el tiempo de Valencia…";
  const cancelar = new AbortController();
  const reloj = setTimeout(() => cancelar.abort(), ESPERA_TIEMPO);

  try {
    // 1. Pedir la URL
    const respuesta = await fetch(URL_TIEMPO, { signal: cancelar.signal });
    if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);

    // 2. Leer el JSON y sacar los valores por su ruta
    const { current } = await respuesta.json();
    const grados = Math.round(current.temperature_2m);
    const sensacion = Math.round(current.apparent_temperature);
    const viento = Math.round(current.wind_speed_10m);
    const hora = current.time.slice(11, 16); // "2026-12-11T12:45" -> "12:45"

    // 3. Montar la tarjeta: icono a la izquierda, datos a la derecha
    const datos = document.createElement("div");
    datos.append(
      crearTexto("span", "tiempo-lugar", "Valencia · ahora mismo"),
      crearTexto("span", "tiempo-grados", `${grados}°C`),
      crearTexto("span", "tiempo-estado", describirTiempo(current.weather_code)),
      crearTexto("span", "tiempo-detalle", `Sensación ${sensacion} °C · Viento ${viento} km/h · Datos de las ${hora}`),
    );
    huecoTiempo.className = "tiempo";
    huecoTiempo.replaceChildren(dibujarIcono(capasDelIcono(current.weather_code, current.is_day === 1)), datos);
  } catch (error) {
    // Si falla, se avisa con calma y el resto de la web sigue igual
    console.warn("No se pudo cargar el tiempo:", error);
    huecoTiempo.className = "tiempo cargando";
    huecoTiempo.textContent = "No se ha podido cargar el tiempo de Valencia ahora mismo.";
  } finally {
    clearTimeout(reloj);
  }
}

cargarTiempo();
