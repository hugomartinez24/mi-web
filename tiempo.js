// ===== API: el tiempo ahora mismo en Valencia =====
// Pide el tiempo actual a Open-Meteo (https://open-meteo.com/) y lo escribe
// en la sección "Sobre mí". No necesita clave. Uso gratuito no comercial.

const URL_TIEMPO =
  "https://api.open-meteo.com/v1/forecast?latitude=39.47&longitude=-0.38" +
  "&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FMadrid";
const ESPERA_TIEMPO = 8000; // milisegundos antes de rendirse

// ===== EL HUECO: el párrafo donde se escribe el tiempo =====
const huecoTiempo = document.getElementById("tiempo");
huecoTiempo.setAttribute("role", "status");
huecoTiempo.style.color = "var(--texto-suave)";

// ===== TRADUCIR EL CÓDIGO DEL TIEMPO: la API da un número, nosotros lo decimos en palabras =====
function describirTiempo(codigo) {
  if (codigo === 0) return "despejado";
  if (codigo <= 2) return "con algunas nubes";
  if (codigo === 3) return "nublado";
  if (codigo <= 48) return "con niebla";
  if (codigo <= 57) return "con llovizna";
  if (codigo <= 67) return "lloviendo";
  if (codigo <= 77) return "nevando";
  if (codigo <= 82) return "con chubascos";
  if (codigo <= 86) return "con chubascos de nieve";
  return "con tormenta";
}

// ===== PEDIR EL DATO Y PINTARLO =====
async function cargarTiempo() {
  huecoTiempo.textContent = "Cargando el tiempo de Valencia…";
  const cancelar = new AbortController();
  const reloj = setTimeout(() => cancelar.abort(), ESPERA_TIEMPO);

  try {
    // 1. Pedir la URL
    const respuesta = await fetch(URL_TIEMPO, { signal: cancelar.signal });
    if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);

    // 2. Leer el JSON y sacar los tres valores por su ruta
    const { current } = await respuesta.json();
    const grados = Math.round(current.temperature_2m);
    const cielo = describirTiempo(current.weather_code);
    const viento = Math.round(current.wind_speed_10m);

    // 3. Escribirlo en la web
    huecoTiempo.textContent =
      `Ahora mismo en Valencia, desde donde programo: ${grados} °C, ${cielo} y viento de ${viento} km/h.`;
  } catch (error) {
    // Si falla, se avisa con calma y el resto de la web sigue igual
    console.warn("No se pudo cargar el tiempo:", error);
    huecoTiempo.textContent = "No se ha podido cargar el tiempo de Valencia ahora mismo.";
  } finally {
    clearTimeout(reloj);
  }
}

cargarTiempo();
