// ===== AJUSTES: cambia estos números y cambia el juego =====
const FUERZA_SALTO = 520;
const GRAVEDAD = 1700;
const VELOCIDAD_MONEDAS = 190;
const ALTURA_MONEDA = 52;

// ===== PIEZAS: personaje, moneda, marcador y botón =====
const cabecera = document.querySelector("header");

function crear(etiqueta, clase, texto = "") {
  const pieza = document.createElement(etiqueta);
  pieza.className = clase;
  pieza.textContent = texto;
  cabecera.append(pieza);
  return pieza;
}

const marcador = crear("p", "marcador", "Monedas: 0");
const croqueta = crear("div", "croqueta");
const moneda = crear("div", "moneda");
const boton = crear("button", "saltar", "Saltar");
boton.type = "button";

// ===== ESTADO: lo que el juego recuerda =====
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
let monedas = 0;
let altura = 0;
let impulso = 0;
let monedaX = 0;
let espera = 0;
let visible = true;
let anterior = performance.now();

function colocarMoneda() {
  monedaX = sinMovimiento ? croqueta.offsetLeft + 10 : cabecera.clientWidth + 20;
}

// ===== REGLAS =====
function saltar() {
  if (altura === 0) impulso = FUERZA_SALTO;
}

function cogerMoneda() {
  monedas += 1;
  marcador.textContent = `Monedas: ${monedas}`;
  espera = 0.6;
}

function tocaMoneda() {
  const juntosDeLado = monedaX < croqueta.offsetLeft + 40 && monedaX + 20 > croqueta.offsetLeft;
  const juntosDeAlto = altura + 36 > ALTURA_MONEDA && altura < ALTURA_MONEDA + 24;
  return juntosDeLado && juntosDeAlto;
}

// ===== MOTOR: se repite unas 60 veces por segundo =====
function fotograma(ahora) {
  const tiempo = Math.min((ahora - anterior) / 1000, 0.05);
  anterior = ahora;

  if (visible) {
    altura = Math.max(0, altura + impulso * tiempo);
    impulso = altura === 0 ? 0 : impulso - GRAVEDAD * tiempo;

    if (espera > 0) {
      espera -= tiempo;
      if (espera <= 0) colocarMoneda();
    } else {
      if (!sinMovimiento) monedaX -= VELOCIDAD_MONEDAS * tiempo;
      if (tocaMoneda()) cogerMoneda();
      else if (monedaX < -30) colocarMoneda();
    }

    croqueta.style.transform = `translateY(${-altura}px)`;
    moneda.style.transform = `translate(${monedaX}px, ${-ALTURA_MONEDA}px)`;
    moneda.hidden = espera > 0;
  }
  requestAnimationFrame(fotograma);
}

// ===== CONTROLES: ratón, dedo y barra espaciadora =====
cabecera.addEventListener("pointerdown", saltar);
boton.addEventListener("click", (evento) => { if (evento.detail === 0) saltar(); }); // tecla Intro
document.addEventListener("keydown", (evento) => {
  if (evento.code !== "Space" || !visible) return;
  evento.preventDefault();
  saltar();
});

// El juego se para cuando la cabecera no está en pantalla
new IntersectionObserver(([zona]) => { visible = zona.isIntersecting; }).observe(cabecera);

colocarMoneda();
requestAnimationFrame(fotograma);
