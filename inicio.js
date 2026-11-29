"use strict";
/* Portada pública (0.41.0).
   Primera pantalla de www.pippole.es para quien llega sin sesión: explica qué
   es Pippole antes de pedir nada. El acceso de siempre sigue intacto, un clic
   más allá («Entrar»), y los enlaces con código (?codigo=…) y la demo (?demo)
   no pasan por aquí: van directos a donde iban.

   Solo en español, como el resto de la plataforma salvo el acceso y las
   pantallas de invitado. Si algún día se traduce, los textos de aquí tienen
   que pasar a i18n.js.

   Todo el texto describe lo que la plataforma hace hoy; no prometas nada que
   no esté construido. Las tarjetas salen de los apartados visibles del
   README: si se activa u oculta un apartado, actualiza también esta lista. */

const LP_APARTADOS = [
  ["Encuestas de clima",
   "Por colectivo o de cultura y confianza, anónimas o con nombre, con resultados por dimensión y eNPS."],
  ["Desarrollo",
   "Revisión de talento con 9-Box, riesgo × impacto, sucesión y plan de desarrollo. Cada responsable rellena su ficha con un código."],
  ["Scorecard",
   "Objetivos, seguimiento, cierre y bonus por tienda, con el consolidado para RR.HH."],
  ["Formación de IA",
   "Curso «Inteligencia artificial en el trabajo», con examen y certificado."],
  ["Pruebas de capacidad",
   "Siete minijuegos —planificación, memoria, atención, cálculo, razonamiento, análisis de datos y priorización— en baterías para tienda y para oficina."],
  ["Personas",
   "Plantilla, usuarios con acceso, tiendas y registro de actividad. De aquí salen los destinatarios de todo lo demás."]
];

const LP_PASOS = [
  ["Se prepara desde RR.HH.",
   "Eliges la encuesta, el ciclo de desarrollo o la formación, y a quién va dirigido."],
  ["Cada persona recibe un código",
   "Le llega por correo y entra con él. Sin usuario, sin contraseña y sin instalar nada."],
  ["Los resultados se ven al momento",
   "Por dimensión, por equipo y por persona, con el detalle de dónde sale cada número."]
];

const LP_PRIVACIDAD = [
  "Las encuestas de clima son anónimas por defecto; solo llevan nombre si se elige expresamente.",
  "Los datos se guardan en la Unión Europea.",
  "La tipografía está alojada en la propia web: la dirección IP de quien entra no se envía a terceros.",
  "En «Tus datos», cada persona puede ver lo que la plataforma guarda sobre ella."
];

function lpSeccion(id, titulo, sub, cuerpo) {
  return `<section class="lp-sec" id="${id}">
    <div class="lp-ancho">
      <h2 class="lp-h2">${esc(titulo)}</h2>
      ${sub ? `<p class="lp-sub">${esc(sub)}</p>` : ""}
      ${cuerpo}
    </div>
  </section>`;
}

function pantallaInicio() {
  pintarPieLegal("oculto");
  const demo = sb && sb.demo;
  const aDemo = demo ? "?demo" : "?demo";
  const aCodigo = demo ? "?demo&codigo=" : "?codigo=";

  const tarjetas = LP_APARTADOS.map(([t, d]) =>
    `<li class="lp-card"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("");

  const pasos = LP_PASOS.map(([t, d], i) =>
    `<li class="lp-paso"><span class="lp-num" aria-hidden="true">${i + 1}</span>
      <div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join("");

  const privacidad = LP_PRIVACIDAD.map(x => `<li>${esc(x)}</li>`).join("");

  $("app").innerHTML = `<div class="lp">
    <header class="lp-top">
      <div class="lp-ancho lp-top-in">
        <span class="lp-marca">${logo(34)}${marcaSVG("linea", 19)}</span>
        <nav class="lp-nav">
          <a href="#lpQue">Qué hace</a>
          <a href="#lpComo">Cómo funciona</a>
          <a href="#lpPriv">Privacidad</a>
        </nav>
        <span class="lp-top-btn">
          <a class="btn small" href="${aCodigo}">Tengo un código</a>
          <button class="btn primary small" data-action="lpEntrar">Entrar</button>
        </span>
      </div>
    </header>

    <section class="lp-hero">
      <div class="lp-ancho lp-hero-in">
        <h1>Recursos Humanos para equipos que no trabajan delante de un ordenador.</h1>
        <p class="lp-lead">Redes de tiendas, franquicias, hostelería, equipos de campo.
          Quien gestiona entra con su usuario. El resto de la plantilla no necesita cuenta:
          recibe un código y entra con él a encuestas, pruebas y formaciones.</p>
        <div class="lp-cta">
          <button class="btn primary" data-action="prCrear">Crear mi espacio de prueba</button>
          <a class="btn" href="${aDemo}">Ver la demostración</a>
        </div>
        <p class="lp-nota">Gratis y al momento: pones el nombre de tu empresa y cuántas tiendas tiene,
          y entras en una Pippole completa con datos de ejemplo. Sin cuenta, sin tarjeta y sin instalar nada.</p>
      </div>
    </section>

    ${lpSeccion("lpQue", "Qué hace", "Seis apartados, pensados para una red con tiendas y oficinas.",
      `<ul class="lp-grid">${tarjetas}</ul>`)}

    ${lpSeccion("lpComo", "Cómo funciona", "",
      `<ol class="lp-pasos">${pasos}</ol>`)}

    ${lpSeccion("lpPriv", "Privacidad", "",
      `<ul class="lp-lista">${privacidad}</ul>
       <p class="lp-nota"><a href="privacidad.html" target="_blank" rel="noopener">Aviso de privacidad</a></p>`)}

    <footer class="lp-pie">
      <div class="lp-ancho lp-pie-in">
        <span>pippole · v${APP_VERSION}</span>
        <a href="privacidad.html" target="_blank" rel="noopener">Aviso de privacidad</a>
      </div>
    </footer>
  </div>`;
  window.scrollTo(0, 0);
}

/* «Entrar» no cambia de página: pinta el acceso de siempre, con su selector
   de idioma, su pie legal y su enlace de código. */
const ACCIONES_INICIO = {
  lpEntrar() { pantallaLogin(); }
};
