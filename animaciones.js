// ===== ANIMACIONES CON MISIÓN =====
// 1. Aparición al hacer scroll: cada sección entra al llegar a ella, para
//    señalar "empieza una sección nueva" y ordenar la lectura.
// 2. Contador: las cifras de "Qué puedo hacer por ti" se cuentan solas una vez,
//    para que el dato se recuerde.
// Si el sistema pide menos movimiento, no se anima nada y todo se ve desde el principio.

const menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!menosMovimiento && "IntersectionObserver" in window) {
  // ===== 1. APARICIÓN AL SCROLL =====
  // La clase solo se pone con JavaScript: sin él, las secciones se ven normales
  const secciones = document.querySelectorAll("main > section");
  secciones.forEach((seccion) => seccion.classList.add("aparece"));

  const vigiaSecciones = new IntersectionObserver((zonas) => {
    zonas.forEach((zona) => {
      if (!zona.isIntersecting) return;
      zona.target.classList.add("visible");
      vigiaSecciones.unobserve(zona.target); // solo la primera vez
    });
  }, { threshold: 0.12 });
  secciones.forEach((seccion) => vigiaSecciones.observe(seccion));

  // ===== 2. CONTADOR ANIMADO =====
  const DURACION = 1200; // milisegundos que tarda en contar

  function contar(cifra) {
    const hasta = Number(cifra.dataset.hasta);
    const inicio = performance.now();
    function paso(ahora) {
      const avance = Math.min((ahora - inicio) / DURACION, 1);
      const suave = 1 - (1 - avance) ** 3; // empieza rápido y frena al final
      cifra.textContent = Math.round(hasta * suave);
      if (avance < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  const cifras = document.querySelectorAll(".cifra");
  cifras.forEach((cifra) => { cifra.textContent = "0"; });

  const vigiaCifras = new IntersectionObserver((zonas) => {
    zonas.forEach((zona) => {
      if (!zona.isIntersecting) return;
      contar(zona.target);
      vigiaCifras.unobserve(zona.target);
    });
  }, { threshold: 0.6 });
  cifras.forEach((cifra) => vigiaCifras.observe(cifra));
}
