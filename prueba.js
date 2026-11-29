"use strict";
/* Espacio de prueba gratuito (0.42.0).

   Desde la portada, cualquiera puede crear su propia Pippole en un par de
   clics: pone el nombre de su empresa y cuántas tiendas tiene, y entra como
   RR.HH. en una plataforma completa, con los seis apartados funcionando.

   Por qué no es un registro con cuenta de verdad: las reglas por fila de la
   base de datos (supabase/schema.sql) son de una sola empresa. Salvo
   `empresas`, `empleados` y `resenas_sitios`, el resto de tablas —`tiendas`,
   `campanas`, `invitaciones`, `actividad`, `documentos`, `perfiles` y las
   `dr_*`— filtran por rol (`mi_rol() = 'admin'`), no por `empresa_id`. Un
   segundo administrador vería los datos del primero. Abrir el alta sin
   rehacer antes esas políticas sería una fuga de datos entre clientes, y
   además chocaría con la regla del proyecto de no tratar datos reales de
   empleados sin contrato de encargado ni visto bueno del DPO.

   Así que el espacio de prueba no toca la base de datos: va sobre el cliente
   de demostración (`demo.js`), con los datos en `sessionStorage` de esa
   pestaña. No hay cuenta, no hay servidor y no hay datos personales. Es
   gratuito de verdad y no compromete a nadie.

   El plan multicliente con alta real está en `supabase/MULTICLIENTE.md`. */

const PRUEBA_KEY = "pp-prueba";
const PRUEBA_MAX = 24;

/* Ciudades para las tiendas de ejemplo. Son nombres de lugar, no marcas. */
const PRUEBA_ES = ["Madrid Centro", "Madrid Norte", "Barcelona", "Valencia", "Sevilla", "Bilbao",
  "Zaragoza", "Málaga", "Murcia", "Valladolid", "Vigo", "Granada", "Alicante", "Córdoba",
  "Gijón", "Pamplona", "Santander", "Salamanca"];
const PRUEBA_PT = ["Lisboa", "Porto", "Braga", "Faro", "Coimbra", "Aveiro"];

/* Lee la configuración del espacio de prueba de esta pestaña. */
function pruebaConfig() {
  try { return JSON.parse(sessionStorage.getItem(PRUEBA_KEY)) || null; } catch (e) { return null; }
}

/* Monta la red de tiendas del espacio antes de crear el cliente de
   demostración: demo.js siembra sus datos a partir de SC.CONFIG.red. */
function pruebaAplicar(cfg) {
  const n = Math.min(PRUEBA_MAX, Math.max(1, parseInt(cfg.tiendas, 10) || 6));
  /* Con más de seis tiendas se reparten entre dos zonas, para que se vea el
     papel del Regional Manager. Con menos, todas en una. */
  const nPt = n > 6 ? Math.min(PRUEBA_PT.length, Math.round(n * 0.3)) : 0;
  const nEs = n - nPt;
  const red = [];
  for (let i = 0; i < nEs; i++)
    red.push({ codigo: "ES" + String(i + 1).padStart(3, "0"), nombre: PRUEBA_ES[i % PRUEBA_ES.length], rm: "es" });
  for (let i = 0; i < nPt; i++)
    red.push({ codigo: "PT" + String(i + 1).padStart(3, "0"), nombre: PRUEBA_PT[i % PRUEBA_PT.length], rm: "pt" });
  SC.CONFIG.red = red;
  return red.length;
}

/* Arranque con ?prueba: reconstruye el espacio de esta pestaña y entra como
   RR.HH. Si no hay espacio guardado (enlace compartido, pestaña nueva),
   enseña el formulario en vez de fallar. */
async function arrancarPrueba() {
  const cfg = pruebaConfig();
  if (!cfg) return pantallaPrueba();
  pruebaAplicar(cfg);
  sb = window.crearClienteDemo();
  const r = await sb.auth.signInWithPassword({ email: emailDe("admin"), password: "demo1234" });
  if (r.error) return pantallaLogin();
  return entrar();
}

/* Formulario: dos campos y dentro. */
function pantallaPrueba() {
  pintarPieLegal("acceso");
  const cfg = pruebaConfig() || {};
  $("app").innerHTML = `<div class="login">
    <div class="login-wrap">
      ${panelMarca()}
      <div class="login-lado">
        <form class="login-card" id="prForm">
          <h1>Tu espacio de prueba</h1>
          <p class="sub">Una Pippole entera para ti, con datos de ejemplo. Sin cuenta, sin tarjeta y sin instalar nada.</p>
          <label>Nombre de tu empresa
            <input id="prEmpresa" maxlength="60" required autofocus value="${esc(cfg.empresa || "")}" placeholder="Mi empresa">
          </label>
          <label>¿Cuántas tiendas o centros tiene?
            <input id="prTiendas" type="number" min="1" max="${PRUEBA_MAX}" required value="${esc(String(cfg.tiendas || 8))}">
          </label>
          <p class="login-err" id="prErr" role="alert"></p>
          <button class="btn primary block" type="submit" id="prBtn">Crear mi espacio</button>
          <p class="hint acc-pie">Se crea al momento y vive solo en esta pestaña del navegador: al cerrarla desaparece.
            No subas datos reales de personas; para eso hace falta contrato y el visto bueno de tu DPO.</p>
        </form>
        <div class="login-o"><span>¿Ya tienes usuario?</span></div>
        <button class="btn block" data-action="prAcceso">Entrar con mi usuario</button>
        <p class="login-pie">${esc(t("unaPlataformaDe"))} · v${APP_VERSION}</p>
      </div>
    </div>
  </div>`;
  $("prForm").addEventListener("submit", async ev => {
    ev.preventDefault();
    const empresa = $("prEmpresa").value.trim();
    const tiendas = parseInt($("prTiendas").value, 10);
    if (!empresa) { $("prErr").textContent = "Pon el nombre de tu empresa."; return; }
    if (!(tiendas >= 1 && tiendas <= PRUEBA_MAX)) {
      $("prErr").textContent = `Pon un número de tiendas entre 1 y ${PRUEBA_MAX}.`; return;
    }
    $("prBtn").disabled = true; $("prBtn").textContent = "Creando…";
    try {
      sessionStorage.removeItem("sc-demo-db");          // espacio nuevo, datos nuevos
      sessionStorage.setItem(PRUEBA_KEY, JSON.stringify({ empresa, tiendas }));
    } catch (e) {
      $("prErr").textContent = "Tu navegador no deja guardar datos en la pestaña. Prueba sin modo privado.";
      $("prBtn").disabled = false; $("prBtn").textContent = "Crear mi espacio"; return;
    }
    location.search = "?prueba";
  });
}

const ACCIONES_PRUEBA = {
  prCrear() { pantallaPrueba(); },
  prAcceso() { pantallaLogin(); }
};

/* Texto de la barra superior cuando se está dentro de un espacio de prueba:
   dice de quién es el espacio y recuerda que no salen datos de la pestaña.
   Devuelve "" fuera del espacio, y entonces app.js pone el aviso de siempre.
   Escapa el nombre: lo escribe quien entra. */
function pruebaBarra() {
  const cfg = pruebaConfig();
  if (!cfg || !cfg.empresa) return "";
  return `Espacio de prueba de <b>${esc(cfg.empresa)}</b> · datos de ejemplo, guardados solo en esta pestaña del navegador. No subas datos reales de personas.`;
}
