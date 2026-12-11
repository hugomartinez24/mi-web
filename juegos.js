// ===== API: juegos que se pueden conseguir gratis ahora mismo =====
// Pide a GamerPower (https://www.gamerpower.com/api-read) los regalos de juegos
// activos, ordenados por popularidad, y pinta los tres primeros como tarjetas.
// No necesita clave. Sus condiciones piden enlazar a GamerPower.com.

const URL_JUEGOS = "https://www.gamerpower.com/api/giveaways?type=game&sort-by=popularity";
const CUANTOS_JUEGOS = 3;
const ESPERA_JUEGOS = 8000; // milisegundos antes de rendirse

// ===== EL HUECO: la rejilla donde van las tarjetas =====
const huecoJuegos = document.getElementById("juegos");
huecoJuegos.setAttribute("aria-live", "polite");

function avisoJuegos(texto) {
  const aviso = document.createElement("p");
  aviso.className = "juegos-aviso";
  aviso.textContent = texto;
  huecoJuegos.replaceChildren(aviso);
}

// ===== LIMPIAR LOS DATOS: quitar el "(Steam) Giveaway" del título y poner la fecha en español =====
function limpiarTitulo(titulo) {
  return titulo.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s*Giveaway\s*$/i, "").trim();
}

function cuandoTermina(fecha) {
  if (!fecha || fecha === "N/A") return "Sin fecha de fin";
  const dia = new Date(fecha.replace(" ", "T"));
  if (Number.isNaN(dia.getTime())) return "Sin fecha de fin";
  return `Hasta el ${dia.toLocaleDateString("es-ES", { day: "numeric", month: "short" })}`;
}

// ===== UNA TARJETA POR JUEGO =====
function crearTarjeta(juego) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "juego";

  const portada = document.createElement("img");
  portada.src = juego.thumbnail;
  portada.alt = "";
  portada.loading = "lazy";
  portada.width = 365;
  portada.height = 205;

  const titulo = document.createElement("h3");
  titulo.textContent = limpiarTitulo(juego.title);

  const datos = document.createElement("p");
  const precio = juego.worth && juego.worth !== "N/A" ? `Antes ${juego.worth} · ` : "";
  datos.textContent = `${juego.platforms} · ${precio}${cuandoTermina(juego.end_date)}`;

  const enlace = document.createElement("a");
  enlace.className = "juego-boton";
  enlace.href = juego.open_giveaway_url;
  enlace.target = "_blank";
  enlace.rel = "noopener";
  enlace.textContent = "Conseguir gratis";
  enlace.setAttribute("aria-label", `Conseguir gratis ${titulo.textContent}`);

  tarjeta.append(portada, titulo, datos, enlace);
  return tarjeta;
}

// ===== PEDIR EL DATO Y PINTARLO =====
async function cargarJuegos() {
  avisoJuegos("Buscando juegos gratis…");
  const cancelar = new AbortController();
  const reloj = setTimeout(() => cancelar.abort(), ESPERA_JUEGOS);

  try {
    // 1. Pedir la URL
    const respuesta = await fetch(URL_JUEGOS, { signal: cancelar.signal });
    if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);
    // 201 = la API funciona, pero hoy no hay regalos activos
    if (respuesta.status === 201) return avisoJuegos("Hoy no hay juegos gratis. Vuelve mañana.");

    // 2. Leer el JSON: es una lista de regalos; nos quedamos con los primeros
    const lista = await respuesta.json();
    const juegos = lista.filter((juego) => juego.status === "Active").slice(0, CUANTOS_JUEGOS);
    if (juegos.length === 0) return avisoJuegos("Hoy no hay juegos gratis. Vuelve mañana.");

    // 3. Pintar una tarjeta por juego
    huecoJuegos.replaceChildren(...juegos.map(crearTarjeta));
  } catch (error) {
    // Si falla, se avisa con calma y el resto de la web sigue igual
    console.warn("No se pudieron cargar los juegos:", error);
    avisoJuegos("No se han podido cargar los juegos gratis ahora mismo.");
  } finally {
    clearTimeout(reloj);
  }
}

cargarJuegos();
