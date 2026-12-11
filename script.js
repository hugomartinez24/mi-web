// ===== AJUSTES: cambia estos números y cambia el juego =====
const FUERZA_SALTO = 620;        // más alto = salta más
const GRAVEDAD = 1800;           // más alto = cae antes
const VELOCIDAD_RANA = 260;      // lo rápido que se mueve a los lados
const VELOCIDAD_INICIAL = 230;   // velocidad del juego al empezar
const VELOCIDAD_MAXIMA = 480;    // velocidad tope
const ACELERACION = 5;           // cuánto se acelera cada segundo
const SERPIENTE_CADA = [1.1, 2.2]; // segundos entre serpientes (mínimo y máximo)
const MOSCAS_CADA = [0.7, 1.5];    // segundos entre grupos de moscas

// ===== DIBUJOS: cada letra es un cuadradito de color =====
const PIXEL = 4;
const COLORES = {
  V: "#5fd35a", O: "#2f8f3f", C: "#d9f7a8", B: "#ffffff", N: "#150a28", // rana
  S: "#ff6b5e", A: "#ffcb2e", R: "#ffffff",                             // serpiente
  L: "#ece4ff", M: "#9c86d6",                                           // mosca
};

const RANA_QUIETA = dibujo([
  "......VVVV..",
  ".....VVBNV..",
  "...VVVVBNVV.",
  "..VVVVVVVVVV",
  ".VVVVVVVVVVV",
  ".VOOVVVNNNNN",
  "VOVVOVVCCCC.",
  "VOVVVOVCCC..",
  "VVOOOVVCVV..",
  ".VVVVV..VVV.",
]);
const RANA_SALTANDO = dibujo([
  "......VVVV..",
  ".....VVBNV..",
  "...VVVVBNVV.",
  "..VVVVVVVVVV",
  ".VVVVVVVVVVV",
  ".VOVVVVNNNNN",
  ".VOVVVCCCCC.",
  "VVO..VVC.VV.",
  "VV.......VV.",
  "V...........",
]);
const SERPIENTE = [
  dibujo([
    "..SSS........",
    ".SNSSS.......",
    "RSSSSS..SSS..",
    "...SSSSSSASSS",
    "...ASSASS.SAS",
  ]),
  dibujo([
    "..SSS........",
    ".SNSSS.......",
    ".SSSSS.......",
    "...SSASSSSSS.",
    "...ASSSASSASS",
  ]),
];
const COBRA = [
  dibujo([
    "..SSSS..",
    ".SNSSSS.",
    "RSSSSSSS",
    "..SAASSS",
    "..SAASSS",
    "...AASS.",
    "....SSS.",
    ".SSSSSSS",
    "SSASSASS",
    ".SSSSSSS",
  ]),
  dibujo([
    "..SSSS..",
    ".SNSSSS.",
    ".SSSSSSS",
    "..SAASSS",
    "..SAASSS",
    "...AASS.",
    "....SSS.",
    ".SSSSSSS",
    "SSASSASS",
    ".SSSSSSS",
  ]),
];
const MOSCA = [
  dibujo(["LL.LL", ".LLL.", "NMMMM", ".MMM."]),
  dibujo([".....", "LLLLL", "NMMMM", ".MMM."]),
];

// Convierte las letras en una imagen
function dibujo(filas) {
  const imagen = document.createElement("canvas");
  imagen.width = filas[0].length * PIXEL;
  imagen.height = filas.length * PIXEL;
  const pincel = imagen.getContext("2d");
  filas.forEach((fila, y) => [...fila].forEach((letra, x) => {
    if (letra === ".") return;
    pincel.fillStyle = COLORES[letra];
    pincel.fillRect(x * PIXEL, y * PIXEL, PIXEL, PIXEL);
  }));
  return imagen;
}

// ===== PIEZAS: pantalla del juego, marcador, mensaje y botones =====
const cabecera = document.querySelector("header");

function crear(etiqueta, clase, texto = "") {
  const pieza = document.createElement(etiqueta);
  pieza.className = clase;
  pieza.textContent = texto;
  if (etiqueta === "button") pieza.type = "button";
  cabecera.append(pieza);
  return pieza;
}

const pantalla = crear("canvas", "pantalla");
const lienzo = pantalla.getContext("2d");
const marcador = crear("p", "marcador");
const mensaje = crear("p", "mensaje");
const botonJugar = crear("button", "jugar", "Jugar");
const botonIzquierda = crear("button", "flecha izquierda", "<");
const botonDerecha = crear("button", "flecha derecha", ">");
pantalla.setAttribute("aria-hidden", "true");
mensaje.setAttribute("role", "status");
botonIzquierda.setAttribute("aria-label", "Mover a la izquierda");
botonDerecha.setAttribute("aria-label", "Mover a la derecha");

const esTactil = matchMedia("(hover: none) and (pointer: coarse)").matches;
const AYUDA = esTactil
  ? "Toca para saltar. Come moscas y esquiva las serpientes."
  : "Flechas para moverte, espacio para saltar. Come moscas y esquiva las serpientes.";

// ===== ESTADO: lo que el juego recuerda =====
const SUELO = 48; // alto del suelo de bloques, igual que en style.css
let ancho = 0;
let alto = 0;
let estado = "listo"; // listo, jugando o fin
let visible = true;
let anterior = performance.now();
let reloj = 0;
let velocidad = 0;
let avance = 0;
let moscasComidas = 0;
let record = leerRecord();
let serpientes = [];
let moscas = [];
let proximaSerpiente = 0;
let proximasMoscas = 0;
let saltoPedido = 0;
let finEn = 0;
let lengua = null;
const teclas = { izquierda: false, derecha: false };
const rana = { x: 0, altura: 0, impulso: 0, ancho: 48, alto: 40 };

function leerRecord() {
  try { return Number(localStorage.getItem("record-rana")) || 0; } catch { return 0; }
}

function guardarRecord() {
  try { localStorage.setItem("record-rana", record); } catch { /* sin guardar, se juega igual */ }
}

function alAzar([minimo, maximo]) {
  return minimo + Math.random() * (maximo - minimo);
}

function pintarMarcador() {
  marcador.textContent = `Moscas: ${moscasComidas}  Récord: ${record}`;
}

// ===== REGLAS =====
function empezar() {
  estado = "jugando";
  cabecera.classList.add("jugando");
  botonJugar.blur();
  mensaje.textContent = "";
  moscasComidas = 0;
  velocidad = VELOCIDAD_INICIAL;
  serpientes = [];
  moscas = [];
  proximaSerpiente = 1.5;
  proximasMoscas = 0.3;
  saltoPedido = 0;
  lengua = null;
  Object.assign(rana, { x: ancho * 0.18, altura: 0, impulso: 0 });
  pintarMarcador();
}

function terminar() {
  estado = "fin";
  finEn = performance.now();
  cabecera.classList.remove("jugando");
  const esRecord = moscasComidas > record;
  if (esRecord) {
    record = moscasComidas;
    guardarRecord();
  }
  const cuenta = `${moscasComidas} ${moscasComidas === 1 ? "mosca" : "moscas"}`;
  const faltan = record - moscasComidas;
  let pista = "";
  if (!esRecord && faltan === 0) pista = " ¡Has igualado el récord!";
  else if (!esRecord) pista = ` Te ${faltan === 1 ? "ha faltado 1 mosca" : `han faltado ${faltan} moscas`} para el récord.`;
  mensaje.textContent = esRecord
    ? `¡Nuevo récord! Has comido ${cuenta}.`
    : `¡Te ha pillado una serpiente! Has comido ${cuenta}.${pista}`;
  botonJugar.textContent = "Otra vez";
  pintarMarcador();
}

// Saltar, o empezar si no se está jugando
function pulsar() {
  if (estado === "jugando") saltoPedido = 0.12;
  // Pausa corta al perder, para no volver a empezar sin querer
  else if (estado === "listo" || performance.now() - finEn > 500) empezar();
}

// Si sueltas pronto, el salto es más corto
function soltarSalto() {
  if (rana.impulso > 260) rana.impulso = 260;
}

function sacarSerpiente() {
  // Las cobras (más altas) aparecen cuando ya has comido algunas moscas
  const esCobra = moscasComidas >= 5 && Math.random() < 0.4;
  const imagenes = esCobra ? COBRA : SERPIENTE;
  serpientes.push({ x: ancho + 10, altura: 0, imagenes, ancho: imagenes[0].width, alto: imagenes[0].height });
}

function sacarMoscas() {
  const cuantas = 1 + Math.floor(Math.random() * 3);
  const base = 24 + Math.random() * 90;
  for (let i = 0; i < cuantas; i += 1) {
    moscas.push({ x: ancho + 10 + i * 38, base, altura: base, fase: Math.random() * 6, ancho: 20, alto: 16 });
  }
}

// ¿Se tocan? "margen" positivo perdona roces, negativo da más alcance
function seTocan(a, b, margen) {
  return a.x + margen < b.x + b.ancho - margen
    && a.x + a.ancho - margen > b.x + margen
    && a.altura + margen < b.altura + b.alto - margen
    && a.altura + a.alto - margen > b.altura + margen;
}

function jugar(tiempo) {
  const tope = Math.max(VELOCIDAD_INICIAL, Math.min(VELOCIDAD_MAXIMA, ancho)); // en móvil, algo más lento
  velocidad = Math.min(tope, velocidad + ACELERACION * tiempo);
  avance += velocidad * tiempo;

  // Rana: a los lados y salto
  const direccion = Number(teclas.derecha) - Number(teclas.izquierda);
  rana.x = Math.max(8, Math.min(ancho * 0.75 - rana.ancho, rana.x + direccion * VELOCIDAD_RANA * tiempo));
  if (saltoPedido > 0 && rana.altura === 0) {
    rana.impulso = FUERZA_SALTO;
    saltoPedido = 0;
  }
  saltoPedido -= tiempo;
  rana.altura = Math.max(0, rana.altura + rana.impulso * tiempo);
  rana.impulso = rana.altura === 0 ? 0 : rana.impulso - GRAVEDAD * tiempo;

  // Salen serpientes y moscas nuevas
  proximaSerpiente -= tiempo;
  if (proximaSerpiente <= 0) {
    sacarSerpiente();
    proximaSerpiente = alAzar(SERPIENTE_CADA);
  }
  proximasMoscas -= tiempo;
  if (proximasMoscas <= 0) {
    sacarMoscas();
    proximasMoscas = alAzar(MOSCAS_CADA);
  }

  // Todo avanza hacia la rana
  serpientes.forEach((serpiente) => { serpiente.x -= velocidad * tiempo; });
  moscas.forEach((mosca) => {
    mosca.x -= velocidad * tiempo;
    mosca.altura = mosca.base + Math.sin(reloj * 5 + mosca.fase) * 6;
  });

  // Comer moscas
  moscas = moscas.filter((mosca) => {
    if (!seTocan(rana, mosca, -5)) return mosca.x > -30;
    moscasComidas += 1;
    lengua = { x: mosca.x + 10, altura: mosca.altura + 8, queda: 0.1 };
    pintarMarcador();
    return false;
  });
  serpientes = serpientes.filter((serpiente) => serpiente.x > -60);
  if (lengua && (lengua.queda -= tiempo) <= 0) lengua = null;

  if (serpientes.some((serpiente) => seTocan(rana, serpiente, 5))) terminar();
}

// ===== PINTAR =====
function poner(imagen, x, altura) {
  lienzo.drawImage(imagen, Math.round(x), Math.round(alto - SUELO - altura - imagen.height));
}

function pintar() {
  lienzo.clearRect(0, 0, ancho, alto);
  const aleteo = Math.floor(reloj * 14) % 2;
  const reptar = Math.floor(reloj * 6) % 2;

  moscas.forEach((mosca) => poner(MOSCA[aleteo], mosca.x, mosca.altura));
  serpientes.forEach((serpiente) => poner(serpiente.imagenes[reptar], serpiente.x, 0));

  if (lengua) {
    lienzo.strokeStyle = "#ff8fb0";
    lienzo.lineWidth = PIXEL;
    lienzo.beginPath();
    lienzo.moveTo(rana.x + 40, alto - SUELO - rana.altura - 18);
    lienzo.lineTo(lengua.x, alto - SUELO - lengua.altura);
    lienzo.stroke();
  }

  if (estado === "fin") {
    // Patas arriba
    lienzo.save();
    lienzo.translate(Math.round(rana.x), Math.round(alto - SUELO - rana.altura));
    lienzo.scale(1, -1);
    lienzo.drawImage(RANA_QUIETA, 0, 0);
    lienzo.restore();
  } else {
    poner(rana.altura > 0 ? RANA_SALTANDO : RANA_QUIETA, rana.x, rana.altura);
  }
  cabecera.style.setProperty("--avance", `${-Math.round(avance % 48)}px`);
}

// ===== MOTOR: se repite unas 60 veces por segundo =====
function fotograma(ahora) {
  const tiempo = Math.min(Math.max(ahora - anterior, 0) / 1000, 0.05);
  anterior = ahora;
  if (visible) {
    if (estado === "jugando") {
      reloj += tiempo;
      jugar(tiempo);
    }
    pintar();
  }
  requestAnimationFrame(fotograma);
}

// Ajusta la pantalla del juego al tamaño de la cabecera
function medir() {
  const nitidez = window.devicePixelRatio || 1;
  const anchoAntes = ancho;
  ancho = cabecera.clientWidth;
  alto = cabecera.clientHeight;
  pantalla.width = Math.round(ancho * nitidez);
  pantalla.height = Math.round(alto * nitidez);
  lienzo.setTransform(nitidez, 0, 0, nitidez, 0, 0);
  lienzo.imageSmoothingEnabled = false;
  if (estado === "listo") rana.x = ancho * 0.18;
  else if (anchoAntes) rana.x = Math.min(rana.x, ancho * 0.75 - rana.ancho);
  pintar();
}

// ===== CONTROLES: teclado, ratón y dedo =====
const LADOS = { ArrowLeft: "izquierda", KeyA: "izquierda", ArrowRight: "derecha", KeyD: "derecha" };
const SALTOS = ["Space", "ArrowUp", "KeyW"];

document.addEventListener("keydown", (evento) => {
  if (!visible || evento.ctrlKey || evento.metaKey || evento.altKey) return;
  if (evento.target.closest?.("a, button")) return; // deja funcionar enlaces y botones
  const lado = LADOS[evento.code];
  if (lado && estado === "jugando") {
    evento.preventDefault();
    teclas[lado] = true;
  } else if (evento.code === "Space" || (SALTOS.includes(evento.code) && estado === "jugando")) {
    evento.preventDefault();
    if (!evento.repeat) pulsar();
  }
});

document.addEventListener("keyup", (evento) => {
  const lado = LADOS[evento.code];
  if (lado) teclas[lado] = false;
  if (SALTOS.includes(evento.code)) soltarSalto();
});

function soltarTodo() {
  teclas.izquierda = false;
  teclas.derecha = false;
}
window.addEventListener("blur", soltarTodo);

cabecera.addEventListener("pointerdown", (evento) => {
  if (evento.target.closest("button")) return;
  if (estado === "jugando") pulsar();
});
cabecera.addEventListener("pointerup", (evento) => {
  if (!evento.target.closest("button")) soltarSalto();
});
botonJugar.addEventListener("click", pulsar);

[[botonIzquierda, "izquierda"], [botonDerecha, "derecha"]].forEach(([boton, lado]) => {
  boton.addEventListener("pointerdown", () => { teclas[lado] = true; });
  ["pointerup", "pointercancel", "pointerleave"].forEach((suceso) => {
    boton.addEventListener(suceso, () => { teclas[lado] = false; });
  });
  boton.addEventListener("contextmenu", (evento) => evento.preventDefault());
});

// El juego se para cuando la cabecera casi no está en pantalla
new IntersectionObserver(([zona]) => {
  visible = zona.intersectionRatio >= 0.4;
  if (!visible) soltarTodo();
}, { threshold: [0, 0.4] }).observe(cabecera);

mensaje.textContent = AYUDA;
pintarMarcador();
new ResizeObserver(medir).observe(cabecera);
medir();
requestAnimationFrame(fotograma);
