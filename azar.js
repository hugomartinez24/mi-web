// ===== API: un juego free-to-play al azar =====
// Pide a FreeToGame (https://www.freetogame.com/api-doc) la lista de juegos
// gratuitos más populares y enseña uno al azar. El botón "Otro juego" elige
// otro de la misma lista sin volver a llamar a la API.
// No necesita clave. Sus condiciones piden enlazar a FreeToGame.com.

const URL_AZAR = "https://www.freetogame.com/api/games?sort-by=popularity";
const ENTRE_LOS_PRIMEROS = 60; // elige entre los 60 más populares
const ESPERA_AZAR = 8000; // milisegundos antes de rendirse

const PLATAFORMAS = { "PC (Windows)": "PC", "Web Browser": "Navegador", "PC (Windows), Web Browser": "PC y navegador" };

// ===== EL HUECO: la tarjeta donde se enseña el juego =====
const huecoAzar = document.getElementById("azar");
huecoAzar.setAttribute("aria-live", "polite");
let listaAzar = [];
let ultimoAzar = -1;

function avisoAzar(texto) {
  huecoAzar.className = "azar cargando";
  huecoAzar.textContent = texto;
}

function crearPieza(etiqueta, clase, texto) {
  const pieza = document.createElement(etiqueta);
  if (clase) pieza.className = clase;
  if (texto) pieza.textContent = texto;
  return pieza;
}

// ===== ELEGIR UNO AL AZAR (sin repetir el anterior) Y PINTARLO =====
function enseñarOtro() {
  let posicion = Math.floor(Math.random() * listaAzar.length);
  if (listaAzar.length > 1 && posicion === ultimoAzar) posicion = (posicion + 1) % listaAzar.length;
  ultimoAzar = posicion;
  const juego = listaAzar[posicion];

  const portada = crearPieza("img", "azar-portada");
  portada.src = juego.thumbnail;
  portada.alt = "";
  portada.width = 365;
  portada.height = 206;

  const año = (juego.release_date || "").slice(0, 4);
  const detalles = [juego.genre, PLATAFORMAS[juego.platform] || juego.platform, año, juego.developer?.trim()]
    .filter(Boolean).join(" · ");

  const jugar = crearPieza("a", "azar-boton", "Jugar gratis");
  jugar.href = juego.game_url;
  jugar.target = "_blank";
  jugar.rel = "noopener";
  jugar.setAttribute("aria-label", `Jugar gratis a ${juego.title}`);

  const otro = crearPieza("button", "azar-boton otro", "Otro juego");
  otro.type = "button";
  otro.addEventListener("click", () => { enseñarOtro(); huecoAzar.querySelector(".otro").focus(); });

  const credito = crearPieza("p", "azar-credito", "Datos de ");
  const enlace = crearPieza("a", "", "FreeToGame.com");
  enlace.href = "https://www.freetogame.com/";
  enlace.target = "_blank";
  enlace.rel = "noopener";
  credito.append(enlace);

  const botones = crearPieza("div", "azar-botones");
  botones.append(jugar, otro);

  const datos = crearPieza("div", "azar-datos");
  datos.append(
    crearPieza("span", "azar-etiqueta", "Un juego gratis al azar"),
    crearPieza("h3", "", juego.title),
    crearPieza("p", "azar-detalles", detalles),
    botones,
    credito,
  );

  huecoAzar.className = "azar";
  huecoAzar.replaceChildren(portada, datos);
}

// ===== PEDIR LA LISTA UNA SOLA VEZ =====
async function cargarAzar() {
  avisoAzar("Buscando un juego al azar…");
  const cancelar = new AbortController();
  const reloj = setTimeout(() => cancelar.abort(), ESPERA_AZAR);

  try {
    // 1. Pedir la URL
    const respuesta = await fetch(URL_AZAR, { signal: cancelar.signal });
    if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);

    // 2. Leer el JSON: una lista de juegos; nos quedamos con los más populares
    const lista = await respuesta.json();
    listaAzar = lista.slice(0, ENTRE_LOS_PRIMEROS);
    if (listaAzar.length === 0) throw new Error("La lista llegó vacía");

    // 3. Enseñar uno
    enseñarOtro();
  } catch (error) {
    // Si falla, se avisa con calma y el resto de la web sigue igual
    console.warn("No se pudo cargar el juego al azar:", error);
    avisoAzar("No se ha podido cargar un juego al azar ahora mismo.");
  } finally {
    clearTimeout(reloj);
  }
}

cargarAzar();
