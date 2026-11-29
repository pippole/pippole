# Registro de versiones

Formato: versión · fecha · qué cambió · si hace falta tocar la base de datos.

## 0.9.0 · 24/09/2026 · **SQL: no**
Estado actual del prototipo.
- Portada con logotipo propio y logotipos del primer cliente.
- Scorecard Retail: objetivos, seguimiento de 6 meses, cierre anual, bonus e informe imprimible.
- Talent Matrix: ficha por persona y mapa 9-Box para RR.HH.
- People Data Centre: datos clave con filtros, KPIs de negocio, de RR.HH. y ajuste al tráfico.
- Pruebas con código de invitado: Psicotécnicos, Mystery Shopper, Clima (por olas y dimensiones), Onboarding y Offboarding.
- Formaciones: Circuito de Venta en 7 paradas, chuleta imprimible, arcade "Un turno en la tienda" y role play con IA (11 escenarios).
- Idiomas: español, inglés y francés en portada, acceso y pantallas de invitado.
- Enlace a una herramienta interna del cliente (requiere VPN).

## 0.9.1 · 24/09/2026 · **SQL: no**
- Se fija el dominio interno de los usuarios. Afecta a `config.js`, al correo del administrador en Supabase y al README.

## 0.10.0 · 26/09/2026 · **SQL: no**
Rediseño de la pantalla de acceso, la primera que ve todo el mundo.

Aspecto:
- A dos columnas en ordenador: panel de marca a la izquierda (logotipo, una sola frase y la cinta de marcas dentro) y formulario a la derecha. En móvil y tablet se apila: primero el panel, debajo el formulario.
- El logotipo del grupo del cliente pasa al panel.
- De tres subtítulos a uno. Campos más altos y fondo con dos tintes en diagonal.

Funcionamiento:
- Botón visible **«Entrar con un código de invitación»**, separado del formulario. Antes era un enlace pequeño: es la puerta de las encuestas, los psicotécnicos y el mystery shopper.
- Ojo para ver la contraseña mientras se escribe.
- «Recordar mi usuario en este equipo»: si está marcado, la próxima vez el usuario viene puesto y el cursor va directo a la contraseña.
- «¿Has olvidado la contraseña?» explica que solo RR.HH. puede restablecerla.
- Mensajes distintos si no hay internet o si el servidor no responde (proyecto de Supabase en pausa), en vez de un error técnico.
- Número de versión en el pie.
- Se puede instalar en el móvil como una aplicación: `manifest.json`, `icon-192.png`, `icon-512.png` y `apple-touch-icon.png`.
- Los textos nuevos están en español, inglés y francés.
- Arreglado: al entrar por `?codigo=` sin código, ya no aparece el aviso de «código caducado» antes de escribir nada.

## 0.10.1 · 26/09/2026 · **SQL: no**
- Un logotipo de la cinta se veía lavado al lado de los demás: reconstruido a opacidad completa.
- Un logotipo cuadrado y de dos líneas quedaba pequeño al lado de los horizontales: sube a 42 px.
- `config.js` sale del paquete y pasa a llamarse `config.EJEMPLO.js`, para que al subir una actualización no pueda machacar las claves del proyecto.

## 0.11.0 · 27/09/2026 · **SQL: SÍ** — ejecuta `supabase/migracion_0.11.sql`

- **Arreglado el fallo que rompía Onboarding.** La base de datos solo aceptaba campañas de tipo psico, mystery y clima; crear una de onboarding o de offboarding fallaba. Ahora acepta los cinco tipos.
- **Rol nuevo: Retail Marketing.** Ve el People Data Centre de toda la red y el Mystery Shopper, y nada más. Ni evaluaciones, ni talento, ni bonus, ni clima. El corte está en la base de datos, no en la pantalla: ese usuario no tiene permiso de lectura sobre la tabla de tiendas y recibe los KPIs por una función que no devuelve datos de personas.
- **Las 21 tiendas reales de España y Portugal**, con su código, en `engine.js` (`CONFIG.red`). En Usuarios y tiendas hay un botón para crear de golpe las que falten.
- **El modo demostración y el prototipo pasan a la estructura real**: 2 Regional Managers (España, y Portugal más Tui) más Retail Marketing, y las 21 tiendas con su código. El recorrido guiado sube a 20 pasos, con uno nuevo que enseña qué ve cada rol.
- Al eliminar a una persona, el registro de actividad ya no guarda su nombre.

Comprobado en un PostgreSQL 16 real: 41 pruebas de acceso, todas pasan. Un Regional Manager no puede soltar ni reasignar sus tiendas ni cambiarlas de año (lo intenta y el dato no se mueve); Retail Marketing no alcanza ni una línea de datos de personas por ninguna vía; el rol anónimo no lee ninguna tabla.

## 0.12.0 · 27/09/2026 · **SQL: no**

**Apartado nuevo: Bajas y absentismo.** Registro de bajas por tienda y tasa de absentismo de la red.

- Datos clave: tasa de absentismo frente al objetivo, días perdidos, procesos abiertos y duración media.
- Desglose por contingencia y tabla por tienda, con las que superan el objetivo marcadas.
- Ficha por tienda para registrar una baja y para poner la fecha del alta. El alta se pone en un campo de fecha de la propia fila, no en una ventana emergente.
- Exportación a CSV.

**Lo que se guarda y lo que no.** Se guardan la contingencia que consta en el parte de baja, las fechas y el puesto. **No se guarda el diagnóstico ni la causa médica, y no hay ningún campo donde escribirlos**: es dato de salud del artículo 9 del RGPD y la empresa no tiene por qué conocerlo. Si el campo existiera, alguien acabaría usándolo.

**Quién lo ve.** RR.HH. toda la red; cada Regional Manager sus tiendas; Retail Marketing **no**. Las bajas viven dentro de `datos.bajas` de cada tienda, así que heredan las reglas que ya existían: no hizo falta tocar el SQL. Verificado, no supuesto.

La tasa se calcula como días naturales perdidos ÷ (plantilla × días del periodo). La plantilla sale del campo `empleados` de los KPIs mensuales; sin ese dato la tasa se muestra vacía en lugar de inventada. El objetivo por defecto es 4,5 %, la referencia habitual del comercio minorista en España: cámbialo en `engine.js` (`CONFIG.absentismoObjetivo`) cuando tengas el dato real de la red.

Comprobado: 50 pruebas de acceso en un PostgreSQL 16 real, todas pasan. Retail Marketing no alcanza las bajas por ninguna vía, incluida la función que le sirve los KPIs. Un Regional Manager ve y edita las de sus tiendas y ninguna más.

## 0.13.0 · 29/09/2026 · **SQL: no**

Rediseño de la pantalla de evaluación del Scorecard, que era la más cargada de toda la plataforma. **De 3.396 px de alto a 2.203.** El cálculo no cambia: el bonus de Málaga sigue dando 607,88 € y la nota 3,65.

Qué se ha quitado de en medio:

- **El campo de evidencias ya no está siempre abierto.** Era el 40 % del alto de cada ítem y casi siempre estaba vacío. Ahora se abre solo cuando importa: en las notas 0 y 2, donde es obligatorio, y cuando ya hay algo escrito. También a mano, con el botón de cada fila.
- **La pregunta de ayuda tampoco.** Útil la primera vez, ruido la décima. Está bajo el mismo botón, y hay un «Ver las preguntas» que las despliega todas de golpe.
- **La etiqueta de nivel bajo cada fila** («En línea con las expectativas») repetía lo que ya dice el botón marcado. Se ha movido dentro del detalle.
- **Los cuatro bloques dejan de ser cuatro tarjetas** con su padding: ahora son cabeceras finas dentro de una sola tarjeta.
- **El factor de cada KPI** era un recuadro de color relleno. Cinco de ellos en la misma tabla eran lo más ruidoso de la pantalla; ahora es el número coloreado, sin caja.

Qué se ha añadido:

- **Barra de progreso**: «9 de 14 valorados · faltan 5».
- **El panel del bonus se queda fijo** mientras puntúas, así que ves moverse la cifra en vez de tener que subir a buscarla.
- **En móvil y tablet el listado lateral de 21 tiendas desaparece** y se cambia de tienda con un desplegable. Antes ocupaba la pantalla entera antes de llegar al trabajo.
- **El lateral pasa de 63 etiquetas de color a 63 puntos**: la misma información, una fracción del ruido.

## 0.14.0 · 03/10/2026 · **SQL: sí** (`supabase/migracion_0.14.sql`)

Todos los apartados de la portada quedan en marcha. Desaparece el bloque «En preparación».

**Formaciones: cinco cursos completos.** Al Circuito de Venta se suman KPIs Retail, Visual Merchandising, P&L y Gestión de equipos, cada uno con cinco paradas en el mismo formato (idea, qué haces, frases que ayudan, cuidado con) y un test final de cinco preguntas corregido en pantalla, con la explicación de cada respuesta. El progreso y el resultado del test quedan registrados por persona. La chuleta y la impresión funcionan para cualquier curso. El contenido es una base para una red de tiendas y conviene que Operaciones lo revise.

**Process Book.** Doce procesos de tienda (apertura, cierre, caja, devoluciones, recepción, inventario, mermas, cambio de campaña, incidencias, demo, acogida y horarios) como listas paso a paso que se marcan desde el móvil mientras se hacen; las marcas se reinician cada día. Buscador, impresión por ficha y edición desde la propia plataforma por RR.HH.: lo que se guarda lo ve toda la red al momento y siempre se puede volver a la versión base. Nueva tabla `documentos`.

**Política de RR.HH.** Trece fichas en lenguaje claro: fichaje y descansos, horarios, vacaciones, permisos retribuidos, baja médica, nacimiento y cuidado de menores, uniformidad, móvil y datos, compras de empleado, gastos, respeto y canal de denuncias, formación y dónde preguntar. Cifras del Estatuto de los Trabajadores vigente; marcado como borrador hasta que lo valide asesoría laboral. Mismo motor y misma edición que el Process Book.

**PRL.** Por tienda: formación de prevención de cada persona con su caducidad (básica, cargas, escaleras, emergencias, primeros auxilios), revisiones del local (evaluación de riesgos, simulacro, extintores), fecha del reconocimiento médico e incidencias con o sin baja. Cuadro de mando de la red con plantilla al día, vencimientos e incidencias del año. Datos en `datos.prl` de cada tienda, con los permisos de siempre. No se guarda el resultado del reconocimiento ni ninguna lesión: no hay campo para ello.

**People Data Centre: ya se cargan los datos.** Pegando desde Excel (reconoce las columnas por su nombre, previsualiza y avisa de lo que no cuadra), subiendo un CSV o con un formulario de un mes para una tienda. Plantilla CSV descargable con las 21 tiendas. Gráficos de tendencia mensual (facturación, productividad, conversión) y ranking de productividad por tienda frente a la media. Pasa de «En diseño» a «En marcha».

**Portada: «Para hoy».** Un bloque con lo que pide atención en todos los apartados, calculado con lo que ya está cargado: evaluaciones completas sin cerrar, objetivos sin validar, riesgo de salida sin acción, bajas de más de 30 días, formación de prevención vencida, revisiones del local, códigos sin responder, meses sin cargar y formaciones pendientes. Cada aviso abre el sitio donde se resuelve.

**Búsqueda rápida** en la cabecera: una tienda, una persona, un apartado, un curso o una ficha del Process Book, y abre directamente. Enter va al primer resultado.

**Bajas y absentismo**: dos gráficos nuevos, días perdidos por mes y tasa mensual frente al objetivo.

**Psicotécnicos pasa a llamarse Pruebas situacionales**, que es lo que son. Solo cambia el nombre.

## 0.14.1 · 05/10/2026 · **SQL: no**

- **El aviso del modo demostración listaba usuarios que ya no existen** (`rm.norte`, `rm.centro`, `rm.sur`, de una versión anterior). Los que crea hoy son `admin`, `rm.es`, `rm.pt` y `marketing`. Quien abría `?demo` y los copiaba recibía «Usuario o contraseña incorrectos». Corregido en los tres idiomas, y el aviso explica además cómo volver al acceso real quitando `?demo` de la dirección.

## 0.15.0 · 06/10/2026 · **SQL: no**

El menú pasa de **catorce tarjetas a seis**. No se ha quitado ninguna función: lo que antes era un apartado suelto ahora es una pestaña dentro del apartado que le corresponde.

| Apartado | Pestañas |
|---|---|
| **Evaluación y Desarrollo** | Scorecard · Consolidado (RR.HH.) · Talent Matrix · Mapa 9-Box (RR.HH.) · Onboarding · Offboarding |
| **People Data Centre** | — |
| **PRL** | Bajas y absentismo · Prevención · Clima |
| **Formaciones** | Formaciones · Pruebas situacionales |
| **Process Book y Políticas** | Process Book · Políticas |
| **Herramienta interna del cliente** | enlace externo |

Más, en detalle:

- **Mystery Shopper sale del menú.** Las campañas y respuestas que hubiera siguen en la base de datos intactas; simplemente ya no hay tarjeta que las abra. Si algún día se quiere recuperar, es una línea de código. Retail Marketing, que antes veía People Data Centre y Mystery Shopper, ahora solo ve el primero.
- **La tarjeta del People Data Centre pierde la lista de KPIs** (productividad por hora trabajada, headcount por hora de apertura…). Se veía bien en la portada pero cargaba la tarjeta de texto que solo importa una vez dentro.
- **Las pestañas van en su propia fila**, bajo la cabecera, con la activa subrayada en rojo. Con seis pestañas ya no caben al lado del nombre del apartado, y así se comportan igual en móvil y en escritorio.
- **El resumen de cada tarjeta se ha rehecho** para que resuma el conjunto: Evaluación y Desarrollo muestra cierres anuales y fichas de talento; PRL, absentismo y formación de prevención al día; Formaciones, cursos completados y pruebas respondidas; Process Book y Políticas, cuántas fichas hay de cada uno.
- **Internamente**, la pestaña del apartado pasa a vivir en `S.tab`, separada de `S.vista`, que queda solo para las vistas internas de Formaciones (recorrido, chuleta, test, práctica con IA y arcade). Antes compartían variable y al agrupar habrían chocado.
- **Arreglado en el modo demostración**: al abrir un cuestionario con código, las respuestas se devolvían por referencia, así que ir respondiendo modificaba la fila guardada antes de pulsar Enviar. Ahora se devuelve una copia. En Supabase real nunca pasó, porque los datos viajan por la red.

## 0.15.1 · 06/10/2026 · **SQL: no**
Portada: jerarquía visual.
- Cabecera en una sola fila: logotipo y título a la izquierda, sello del grupo a la derecha. Antes los dos logotipos quedaban apilados y descolocados.
- "Para hoy" pasa a una fila por aviso: el texto ya no se parte en tres líneas y el apartado de destino queda alineado a la derecha. Contador de lo urgente junto al título y filo rojo cuando hay algo que no es informativo.
- El pie de cada tarjeta deja de ser rojo. El rojo pasa a significar algo: cada tarjeta lleva un contador de lo que pide atención en ese apartado, enlazado con "Para hoy".
- "Usuarios y tiendas" deja de ser una tarjeta huérfana en su propia fila y pasa a una barra de gestión bajo la rejilla.
- El enlace externo deja el borde discontinuo (parecía sin terminar) y se distingue por fondo.

## 0.16.0 · 06/10/2026 · **SQL: no**
Navegación de dos niveles y sello del grupo en la cabecera.
- El sello del grupo deja la portada y pasa a la cabecera, a 38 px.
- Al entrar en un apartado con varias pantallas se ve primero su índice, con las mismas tarjetas de la portada: título, descripción y un dato real de cada pantalla. Las pestañas de arriba siguen estando para saltar directo.
- Botón "Atrás" en la cabecera, que sube un nivel cada vez: pantalla → índice del apartado → portada. Cuando el botón ya dice el nombre del apartado, deja de repetirse al lado.
- People Data Centre y PRL intercambian su sitio en la portada. El título de People Data Centre pasa a dorado, igual que el enlace externo va en azul.
- Descripciones nuevas en los tres idiomas para Consolidado, Mapa 9-Box, Prevención, Offboarding y Formaciones.

## 0.16.1 · 06/10/2026 · **SQL: no**
- En la cabecera, arriba a la izquierda, queda solo el logotipo del grupo. El del cliente sigue presidiendo la portada.

## 0.17.0 · 06/10/2026 · **SQL: no**
Borrar y vaciar en las encuestas y pruebas (Clima, Pruebas situacionales, Onboarding y Offboarding).
- **Borrar** en cada fila de la tabla de códigos. Si el código ya está respondido, el aviso dice que esa respuesta se pierde.
- **Borrar los N sin responder**, en la cabecera de la tabla: limpia los códigos que nadie ha contestado y deja intactas las respuestas recibidas. Sirve para repetir un reparto sin perder lo ya recogido.
- **Borrar campaña**, junto a "Nueva campaña": se lleva la campaña, sus códigos y sus respuestas. Pide escribir BORRAR.
- Todo esto solo para el administrador, igual que la política de la base de datos, que ya permitía borrar solo a admin. No ha hecho falta tocar SQL.
- Las confirmaciones pasan a hacerse dentro de la página, no con el diálogo del navegador: en algunos entornos `confirm()` devuelve "no" sin llegar a preguntar, y una acción que borra datos no puede depender de eso. Cerrar una campaña usa ya el mismo cuadro.

## 0.18.0 · 06/10/2026 · **SQL: SÍ** — ejecuta `supabase/migracion_0.17.sql`
El código de acceso ahora hay que teclearlo, y se puede invitar a una persona que no es usuaria de la plataforma.
- **El enlace del correo ya no lleva el código dentro.** Antes abría la prueba directamente, así que el código no servía de nada y un correo reenviado daba acceso a la prueba de otra persona. Ahora el enlace lleva a la pantalla de acceso y hay que escribir el código.
- **Alta temporal de la persona**: nombre, puesto y correo al generar el código, sin que tenga que ser usuaria de la plataforma. Se borra con la campaña.
- **Enviar correo** desde la fila: abre tu cliente de correo con destinatario, asunto y mensaje puestos. El envío sale de tu buzón, con tu firma.
- **Ver respuestas también en las encuestas anónimas**: se ve lo que contestó cada código, nunca quién lo usó, con el aviso puesto en la propia ficha.
- Corregido: la ficha de respuestas se rompía en cuanto la plantilla llevaba una pregunta de eNPS, como la de clima. Daba por hecho que todas las preguntas tienen opciones.
- Corregido: en las formaciones, la lista de «Cuidado con» se salía de su columna y se montaba encima de «Qué haces». La clase `ojo` se llamaba igual que el botón que enseña la contraseña en el acceso, que va posicionado en absoluto. Renombrada a `cuidado`.

## 0.19.0 · 06/10/2026 · **SQL: SÍ** — vuelve a ejecutar `supabase/migracion_0.17.sql`
Las formaciones se pueden enviar a gente que no tiene cuenta, con el mismo circuito que la Encuesta de Clima.
- Pestaña nueva en Formaciones: **Enviar a tienda**. RR.HH. crea una campaña eligiendo el curso, genera un código por persona (nombre, puesto y correo) y lo envía.
- Quien recibe el código lee el curso pantalla a pantalla desde su móvil, con Anterior y Siguiente, y al final hace el test. Puede volver al curso desde el test.
- Al enviar ve **su nota y la corrección**: qué contestó, cuál era la respuesta correcta y por qué. En una formación eso es el contenido, no un extra. Se aprueba con el 60 %.
- La nota vuelve a la plataforma: participación, resultado medio, resultado por pregunta y por tienda, los mismos cuadros que ya existían.
- El test de cada curso se convierte en una plantilla igual que las demás, así que puntuar, ver respuestas, enviar el correo y borrar funcionan sin código nuevo. El Circuito de Venta queda fuera porque no tiene test.
- La migración 0.17 añade `formacion` a los tipos de campaña permitidos. Si ya la habías ejecutado, vuelve a pasarla: está escrita para poder repetirse.

## 0.19.1 · 06/10/2026 · **SQL: no**
Repartir los códigos de una encuesta anónima, sin romper el anonimato.
- Tarjeta **Repartir en la tienda** en las campañas anónimas: eliges la tienda y obtienes, o bien un único mensaje con todos sus códigos sin usar para mandárselo al responsable, o bien las papeletas listas para imprimir y recortar.
- No hay envío individual por correo en las anónimas, y es deliberado: mandar un código a cada persona deja en tu bandeja de enviados qué código tiene quién, que es justo lo que la encuesta promete no saber. El aviso lo explica en la propia pantalla.
- En las campañas nominativas (pruebas situacionales, onboarding, offboarding, formaciones) sigue estando el envío persona a persona, que ahí sí tiene sentido.

## 0.20.0 · 06/10/2026 · **SQL: no**
La encuesta de clima puede ser anónima o con nombre, y el equipo de cada tienda vive en la plataforma.
- **Dos versiones de cada encuesta de clima.** Al crear la campaña eliges plantilla: «anónima» (la de siempre, intacta) o «con nombre». En la nominativa, la primera pantalla que ve la persona dice sin rodeos que su nombre va asociado a sus respuestas y quién las lee. No se promete lo que no se puede cumplir.
- **Tiendas y equipos de tienda**, apartado nuevo en Usuarios y tiendas: nombre, puesto y correo de cada persona de sala, editable en la propia tabla. No son usuarios de la plataforma ni entran en el Scorecard. Botón para traer el SM y el ASM del Scorecard sin volver a teclearlos, y descarga en CSV.
- **Generar códigos desde el equipo**: en las campañas con nombre sale la lista de la tienda con casillas. Quien no tiene correo o ya tiene código aparece desactivado, así que no se duplica ni se genera un código que no se puede enviar.
- **Añadir a una persona a mano** sigue estando, para quien no está en la libreta.
- **Enviar a todos los pendientes**: abre un correo por persona, con un respiro entre uno y otro.
- En las campañas anónimas no aparece nada de esto: solo el reparto en tienda de la 0.19.1.

## 0.21.0 · 06/10/2026 · **SQL: SÍ** — `supabase/migracion_0.20.sql`, y hay que montar la función
Envío real de correos desde una dirección de la empresa.
- **Función `enviar-invitacion`** en Supabase (Edge Function), en `supabase/funciones/`. La plataforma es un sitio estático y no puede enviar nada por sí misma; la clave del proveedor de correo tampoco puede estar en el navegador. La función hace las dos cosas.
- Antes de enviar comprueba: lee las invitaciones **con la sesión de quien llama**, así que las políticas de la base de datos ya filtran (un RM solo escribe a su gente); si alguna no le sale, no envía ninguna; no envía a campañas cerradas, a quien ya respondió, ni a direcciones mal formadas; máximo 50 por llamada.
- **`correoDirecto` en config.js**: con `false` (por defecto) el botón abre tu programa de correo, como hasta ahora. Con `true` envía la plataforma. Nada se rompe mientras no esté montado.
- Columna **`enviado`**: la tabla de códigos dice cuándo se envió cada uno y el botón pasa a decir «Reenviar». La escribe la función; la plataforma sigue sin tener permiso de UPDATE sobre invitaciones.
- **`supabase/CORREO.md`**: el paso a paso completo, incluido lo que tiene que hacer IT con el DNS.

## 0.22.0 · 07/10/2026 · **SQL: no**
Seguimiento de formaciones: pestaña nueva en Formaciones.
- **Enviar a tienda** mira una campaña; **Seguimiento** las mira todas a la vez, que es la pregunta de una reunión de RR.HH.: quién de la red ha hecho qué y quién no.
- Arriba, cuatro datos: formaciones hechas sobre enviadas, cuántas superadas, nota media y cuántas quedan pendientes (con cuántas ni siquiera se han enviado).
- **Matriz de tiendas por curso**, con el color puesto: verde si la tienda lo tiene todo hecho, ámbar si va a medias, rojo si no ha empezado.
- **Tabla de personas** filtrable por tienda, curso y estado, con la nota, la fecha y el botón para ver sus respuestas o reenviarle el código.
- **Recordar a los pendientes**: un botón que escribe a todos los que aún no la han hecho. Usa el envío directo si está configurado, y si no, abre el correo.
- **Descargar CSV** de todo el seguimiento, para el informe de formación o para RR.HH. corporativo.
- Cada Regional Manager ve solo a la gente de sus tiendas; el administrador, toda la red.

## 0.22.1 · 07/10/2026 · **SQL: no**, pero hay que volver a desplegar la función
- **Botón Actualizar** en las campañas. La pantalla se pintaba con lo que había al entrar, así que quien respondía mientras tú mirabas no aparecía hasta recargar el navegador. Ahora se piden las respuestas nuevas y te dice cuántas han llegado.
- **Correo rediseñado**: maquetado con tablas, que es lo único que Outlook renderiza igual que el resto; filete de color arriba, la marca en tipografía, el código en su propia caja, botón sólido, firma con el apartado. Sin imágenes remotas, por dos motivos: la mayoría de los clientes las bloquean y, además, la plataforma está en privado, así que un logotipo alojado ahí no cargaría.
- Comprobado a 760 y a 400 píxeles: sin desbordes. La dirección larga ya parte de línea, que era lo que descuadraba el móvil.

## 0.23.0 · 08/10/2026 · **SQL: no**
Formación: un solo formato, el Circuito medible y caducidad anual.
- **Fuera el role play con IA.** No encajaba y, sobre todo, no funcionaba: necesita el entorno de claude.ai, así que en Netlify y en GitHub Pages enseñaba un recuadro de error. Borrado el módulo entero, no escondido.
- **El Circuito de Venta ya tiene test**: siete preguntas, una por parada, con la corrección explicada. Era la única formación para todo el equipo y la única que no se podía enviar ni medir. Ahora se envía como las demás.
- **Caducidad anual**: una formación hecha en una campaña de un año anterior aparece como «Caducada» y deja de contar como vigente, ni en los contadores ni en la matriz. El seguimiento carga también el año anterior para poder decirlo. El recordatorio no las toca: una caducada necesita campaña nueva, no un reenvío.
- **Repartir en la tienda, también en las formaciones**: el mensaje para el responsable lleva cada código con el nombre de su persona, y las papeletas imprimibles salen con el nombre encima. Es la vía para quien no tiene correo, que en tienda son la mayoría.
- El cliente de demostración aprende `gte`, `lte` e `in`, que le faltaban.

## 0.24.0 · 09/10/2026 · **SQL: no**
Formación nueva: **Un turno seguro**, un escape room de PRL.
- Cuatro dependencias de la tienda — trastienda, sala de venta, zona de caja y almacén alto — con 17 riesgos escondidos entre objetos que están bien puestos. Acertar es distinguirlos, no pulsar todo.
- Cada sala completa da una llave; con las cuatro se abre la taquilla, que son tres preguntas con corrección explicada. El resultado queda en el progreso del curso.
- Al final, el listado de los 17 riesgos por sala con qué se hace en cada caso, imprimible para colgar en la trastienda.
- Las salas van dibujadas en SVG, no en imágenes: pesan unos kilobytes en lugar de megabytes, se ven nítidas en cualquier pantalla y no dependen de ningún banco de imágenes. Los puntos van en porcentajes, así que el día que haya fotos de una tienda real solo se cambia el fondo.
- **Todavía no se puede enviar a externos.** El progreso vive en el navegador, no en la invitación. Hacerlo enviable es otra pieza.

## 0.25.0 · 09/10/2026 · **SQL: no**
Un turno seguro, rehecho: ahora hay que decidir, usa fotos de tiendas reales y se puede enviar con código.
- **Hay que decidir en cada objeto.** Antes de ver la explicación, la persona elige «Es un riesgo» o «Está bien», y el objeto solo muestra un nombre neutro («Las cajas de la esquina») para no regalar la respuesta. La primera decisión es la que cuenta y los fallos restan. Antes se ganaba pulsando todos los círculos.
- **La nota sale de todo el recorrido**: cada objeto es un punto, más las tres preguntas de la taquilla. Al terminar, la lista de lo que se escapó.
- **Fotos de tienda** en las tres zonas de sala, comprimidas y con las personas difuminadas. (Retiradas en la 0.40.)
- La trastienda y el almacén siguen dibujados hasta que haya fotos. Sale la zona de caja dibujada.
- Un hilo mínimo: el Store Manager está de vacaciones y antes de abrir das una vuelta.
- **Se envía con código** desde Enviar a tienda, como cualquier formación: por dentro es una plantilla de preguntas, así que puntúa, vuelve al seguimiento y se ve en Ver respuestas sin nada aparte.
- Las fotos van en `img/` y el flujo de GitHub Pages las publica.

## 0.26.0 · 13/11/2026 · **SQL: no**
La plataforma pasa a llamarse **Pippole** y se sirve en www.pippole.es. Identidad «Cercana».
- **Sin referencias al primer cliente ni a su grupo en la interfaz**: fuera sus logotipos, la cinta de marcas y sus nombres en cabecera, acceso, pantallas de invitado e informes.
- **Logotipo nuevo**: «pippole» en minúsculas y un bocadillo con dos puntos.
- **Colores**: violeta #5B3FD9 como color principal, tinta #231A3D y fondo #FBF7FF, con su versión oscura.
- **Tipografía**: Plus Jakarta Sans, alojada en la propia web (`fonts/`), sin llamadas a Google.
- Botones y campos más redondeados.
- **Sigue igual (contenido del cliente)**: nombres de las tiendas, guiones del Circuito de Venta, pregunta eNPS y fotos de la formación PRL.
- El correo de invitación cambia de diseño: hay que volver a desplegar la función `enviar-invitacion`.

## 0.27.0 · 16/11/2026 · **SQL: no**
- **Ver como (RR.HH.)**: en el menú de usuario, arriba a la derecha, el administrador elige cualquier usuario y ve la plataforma exactamente como la ve esa persona, al instante y sin cerrar sesión.
  - Una banda avisa de que estás en esa vista y lleva el botón «Volver a mi usuario».
  - Lo que se guarde en esa vista queda a nombre del administrador, porque la sesión con la base de datos sigue siendo la suya.
  - En esa vista se ocultan «Cambiar mi contraseña» y Usuarios y tiendas.
- **Mis tiendas (Regional Manager)**: lo primero de la portada son sus tiendas, con el estado de objetivos, seguimiento y cierre, y lo que está pendiente (bajas abiertas, PRL).
  - Al entrar en una tienda se abre su ficha con todos los apartados ya filtrados por esa tienda: Scorecard, Talent Matrix, Onboarding, Offboarding, Bajas, Prevención, Clima, People Data Centre, Enviar formaciones, Seguimiento y Pruebas situacionales.
  - «Atrás» vuelve a la ficha de la tienda.
  - El menú general de apartados sigue debajo, como antes.

## 0.27.1 · 16/11/2026 · **SQL: no**
- **Logotipo nuevo: la π de pippole.** Dos personas que sostienen juntas una barra y forman una π, el «pi» con el que empieza el nombre. Sustituye al bocadillo en la cabecera, la pantalla de acceso, los informes, el icono de pestaña y de app, y el correo (donde aparece como «π pippole»).
- El icono de pestaña cambia de nombre (`favicon.svg?v=28`), así el navegador no muestra uno antiguo guardado.

## 0.28.0 · 16/11/2026 · **SQL: sí** (`supabase/migracion_0.28.sql`)
Pippole se centra en tres bloques: **Encuestas de clima**, **Desarrollo** y **Formación de IA**.
- **Apartados ocultos, no borrados**: Scorecard, PRL, People Data Centre, Process Book y el enlace externo (lista `MODULOS_OCULTOS` en `app.js`). «Para hoy» solo avisa de lo visible.
- **Encuestas de clima** pasa a ser un bloque propio (antes era una pestaña de PRL).
- **Formación de IA**: de momento renombra el bloque de formaciones (sin pruebas situacionales). El contenido del prototipo Vigente está pendiente de acceso.
- **Desarrollo (nuevo)**: el Talent Review v1.0 llevado a la web, en dos ámbitos.
  - **Oficina**: cada manager valora a su equipo. **Retail**: el Regional Manager valora a sus Store Managers y cada Store Manager a su Assistant.
  - **Ficha del responsable** (`desarrollo_eval.js`), igual que la v1.0: portada con calendario y aviso de datos, equipo con progreso, ficha en cuatro pasos (desempeño y potencial por banda y nota, evidencias con mínimo y avisos de datos sensibles y de cifra, justificación a partir de 8, 13 competencias, riesgo × impacto con acción de retención, trayectoria, criticidad y sucesión, plan A y B con autoplan, conversación), no evaluable, alta manual, salida, mapa del equipo al final, avisos de distribución, pendientes, encuesta y envío, impresión y CSV.
  - Entra con un código `TR-…` desde «Entrar con un código de invitación». Se guarda solo en el servidor; RR.HH. solo cuenta lo enviado.
  - **Panel de RR.HH.** (`desarrollo.js`): crear ciclo, cargar plantilla pegada desde Excel o generarla desde las tiendas, códigos y enlaces, estado de entregas, acuse y recordatorio, voz de los responsables; KPIs, cola de decisiones con estado guardado, filtros, mapa 9-Box, retención A0–C2, competencias, planes y sucesión, ficha ejecutiva, panel de datos con guardarraíles 20/70/10 y calibración por responsable; CSV maestro y resumen ejecutivo.
  - Cambios respecto a la v1.0: un solo catálogo de 9-Box, guardarraíl con texto corregido («banquillo corto»), cola de decisiones visible y con estados, sin códigos de vuelta ni Power Automate.
- **Base de datos**: tablas `dr_ciclos`, `dr_evaluadores`, `dr_personas`, `dr_decisiones` (solo RR.HH.) y funciones `dr_abrir`, `dr_guardar`, `dr_alta`, `dr_entregar` para el responsable con código.
- En modo demostración, el botón de acceso con código conserva el modo demostración.

## 0.28.1 · 16/11/2026 · **SQL: no** · **Función de correo: sí** (volver a desplegar `enviar-invitacion`)
- **Un solo sistema de códigos para todo lo que rellenan terceros**: encuestas de clima, formaciones y Talent Review entran por la misma puerta («Entrar con un código de invitación») y con el mismo formato de código (`XXXX-XXXX`). Los códigos `TR-…` ya creados siguen valiendo.
- **Desarrollo envía el código por correo desde la plataforma**, como las encuestas: botón «Enviar correo» por responsable y «Enviar a todos los pendientes». La función `enviar-invitacion` acepta ahora `{ tipo: "desarrollo", ids }`, con un texto propio («Te toca valorar a tu equipo…»).
- La tabla de entregas muestra si se ha enviado el correo y cuándo.
- Los scripts llevan `?v=versión` para que el navegador no mezcle archivos de versiones distintas tras publicar. **Al publicar una versión nueva hay que cambiar ese número en `index.html`.**

## 0.36.1 · 19/11/2026 · **SQL: no**
- Employer Branding queda **aparcado y oculto** (en `MODULOS_OCULTOS`) hasta retomarlo: falta la clave de Google (`GOOGLE_PLACES_KEY`) y la migración 0.36. El código y la función siguen listos; mientras está oculto no se consulta Google.

## 0.36.0 · 19/11/2026 · **SQL: sí** (`supabase/migracion_0.36.sql`) · función nueva `resenas`
- **Employer Branding**, apartado nuevo (solo RR.HH.): las reseñas de Google de cada tienda y de la oficina.
  - Cifras: nota media ponderada, total de reseñas, nuevas desde tu última revisión y sitios por debajo de 4.
  - Una ficha por sitio con su nota, total, enlace a Google Maps y las reseñas que da Google (hasta 5), con las de 3 estrellas o menos destacadas. Filtros «Con nuevas» y «Con reseñas de 3 o menos», y orden por peor nota, más reseñas o nombre.
  - **Avisos**: la campana avisa de las reseñas nuevas (porque sube el total). Se consulta Google sola una vez al día por persona y siempre que se pulse «Actualizar».
  - «Sitios de Google»: cada tienda se vincula con su ficha buscando en Google; la oficina y otros sitios se añaden igual.
- Función `supabase/functions/resenas` (Google Places API New, clave en el secreto `GOOGLE_PLACES_KEY`; solo rol admin). No guarda reseñas: las condiciones de Google solo permiten guardar el identificador del sitio. Lo «ya visto» se recuerda en el navegador de cada persona.
- Límite de Google con esta vía: nota, total y como mucho 5 reseñas por sitio. Para leerlas todas (y responderlas) el paso siguiente es Google Business Profile, con el acceso de quien gestiona las fichas.
- `desplegar-funciones.yml` despliega también `resenas`.

## 0.35.0 · 19/11/2026 · **SQL: no** · se vuelve a desplegar la función de correo
- **Encuestas de clima anónimas o con nombre.** En «Nueva encuesta» → Opciones, interruptor «Respuestas anónimas» (encendido por defecto).
  - Anónima, como hasta ahora: el código no lleva nombre, nadie sabe quién ha respondido qué y los resultados salen por tienda, departamento o grupo con 5 respuestas o más.
  - Con nombre: cada código va a una persona (nombre y correo en la invitación). El correo y la encuesta lo dicen claramente. La campaña muestra «Quién ha respondido», el recordatorio solo llega a quien falta (con su propio código) y Resultados añade «Respuestas por persona» y el nombre junto a cada comentario.
  - Se guarda en `campanas.config.anonima`. En las anónimas los nombres no se guardan en ningún sitio.
- **Correo**: el código lleva encima «Por si el botón no funciona» (el botón ya lo incluye y no hace falta escribirlo). El texto de clima dice «cómo vives tu trabajo» en lugar de «en tu tienda», que no encajaba en oficinas.

## 0.34.3 · 19/11/2026 · **SQL: no** · se vuelve a desplegar la función de correo
- La vista previa del correo ya no depende de descargar la plantilla en el navegador: en la web publicada no se conseguía (ni como módulo ni como script).
  - Si el navegador no puede cargarla, la vista previa la monta la propia función de correo (modo `vista_previa`: no envía nada ni lee datos de nadie) y se actualiza mientras se escribe.
  - El correo que sale no cambia.

## 0.34.2 · 19/11/2026 · **SQL: no** · se vuelve a desplegar la función de correo
- Arreglo de verdad de «No se ha podido cargar la plantilla del correo»: el navegador no conseguía descargarla como módulo.
  - `supabase/functions/_shared/correo.js` es ahora un script normal que deja sus funciones en `CORREO`. La web lo carga como el resto de ficheros, desde `correo_plantilla.js` en la raíz del sitio; la función de correo lo importa igual que antes.
  - El correo que sale no cambia.

## 0.34.1 · 19/11/2026 · **SQL: no**
- Arreglo: en la web publicada, «Ver y editar el correo» decía «No se ha podido cargar la plantilla del correo».
  - La plantilla se carga ahora cuando hace falta, primero desde una copia en la raíz del sitio (`correo_plantilla.js`, que crea `publicar-pages.yml`) y, si no está, desde `supabase/functions/_shared/correo.js`.
  - Si aun así falla, el aviso muestra el motivo.

## 0.34.0 · 19/11/2026 · **SQL: no** · se vuelve a desplegar la función de correo
- **Personas reúne la plantilla, los usuarios y las tiendas.** Cuatro pestañas: Plantilla, Usuarios con acceso, Tiendas y Actividad (las tres últimas, solo RR.HH.). Desaparece el apartado «Usuarios y tiendas»; el menú del nombre lleva a Usuarios con acceso.
- **Todo se elige de Personas**:
  - **Desarrollo**: «Elegir de Personas» marca a los responsables, que entran con su equipo directo (quien los tiene como responsable). Nombre en formato «APELLIDOS, NOMBRE», categoría «Manager» para quien tiene equipo (en retail, Store Manager o Assistant según el puesto) y antigüedad desde la fecha de alta. Pegar desde Excel sigue disponible, plegado.
  - **Formaciones y demás campañas** («Enviar a muchas personas a la vez»): por tipología, por ubicación o persona a persona, también oficinas, comerciales y demostradores. Antes, solo tiendas.
  - **Scorecard**: «Traer de Personas» añade al Store Manager y al Assistant de la tienda.
- **Ver y editar el correo antes de enviarlo**, en encuestas de clima, formaciones, campañas y Desarrollo:
  - Vista previa exacta, en ordenador y en móvil, con un código de ejemplo.
  - Se pueden cambiar el asunto, el texto principal, una nota destacada (por ejemplo, la fecha límite), la firma y el cargo. El código, el botón y «Cómo funciona», no.
  - Los cambios se guardan en la campaña (`campanas.config.correo`) o en el ciclo (`dr_ciclos.config.correo`) y valen para todos sus envíos y recordatorios. Un Regional Manager ve el correo pero no lo cambia.
  - La plantilla del correo pasa a `supabase/functions/_shared/correo.js`, que comparten la función de envío y la web. Sin cambios, el correo sale igual que antes.
- **Scorecard vuelve a verse**, con sus pestañas Scorecard y Consolidado. Talent Matrix, Mapa 9-Box, Onboarding y Offboarding siguen en el código, sin pestaña (el talento va en Desarrollo).
- Encuestas de clima: «Ver cómo la recibirán» pasa a llamarse «Probar la encuesta», junto a «Ver y editar el correo».

## 0.33.1 · 19/11/2026 · **SQL: no**
- **Importar usuarios desde Excel o Word** (Usuarios y tiendas → «Importar desde Excel o Word»), con la misma pantalla de revisión que Personas.
  - Reconoce nombre (o nombre y apellidos juntos), usuario, rol («Regional Manager», «RR.HH.», «Administrador», «Marketing»…), zona, correo y contraseña.
  - Si no viene el usuario, se forma con el nombre y el primer apellido (o con el correo) sin repetir ninguno; si no viene la contraseña o tiene menos de 8 caracteres, se genera una de 12.
  - Avisa de usuarios que ya existen o se repiten en el archivo y del rol que se pone por defecto.
  - Se crean de uno en uno. Si el sistema de acceso pone un límite de altas seguidas, se para y dice cuántos faltan.
  - Al terminar se enseñan las contraseñas una sola vez, con descarga en CSV para comunicarlas.
- Las tiendas de cada Regional Manager se siguen asignando en la tabla de tiendas.

## 0.33.0 · 18/11/2026 · **SQL: sí** (`supabase/migracion_0.33.sql`, después de la 0.32)
- **Personas**, apartado nuevo: la plantilla de la empresa (nombre, apellidos, correo, puesto, tipología, ubicación, departamento, responsable directo, fechas de alta y baja).
  - Tipologías: tiendas, oficinas, comerciales y demostradores. Si la ubicación coincide con una tienda, la persona queda en esa tienda.
  - RR.HH. da de alta, edita, da de baja (se conserva) o borra. El Regional Manager ve a las personas de sus tiendas, sin editar. Marketing no las ve.
  - Cifras por tipología, búsqueda, filtros por ubicación y estado, y descarga en CSV.
- **Importar desde un archivo**, que se lee en el navegador sin salir a ningún sitio:
  - Excel (.xlsx), CSV o texto, tablas de Word (.docx) o una lista pegada.
  - Reconoce las columnas por su título («E-mail», «Centro de trabajo», «Cargo», «Responsable directo»…), aunque haya filas de título encima, y separa «Nombre y apellidos» en dos.
  - Pantalla de revisión antes de guardar: qué hay en cada columna (se puede cambiar), cada fila editable, y avisos de correo mal escrito o repetido, sin correo, sin ubicación, tienda que no existe o responsable que no se encuentra.
  - Quien ya estaba (mismo correo) no se duplica: se actualiza lo que el archivo trae relleno. Los responsables se enlazan por nombre o correo, también entre personas del mismo archivo.
  - La lectura con IA (PDF, fotos, texto sin tabla) aparece preparada pero apagada hasta que lo apruebe el responsable de protección de datos.
  - Excel antiguo (.xls) y Word antiguo (.doc): se pide guardarlos como .xlsx o .docx.
- **Encuestas de clima, «A quién»**: ya no se pega una lista.
  - **Personas dadas de alta**: todas las de la tipología de la encuesta, solo algunas tiendas, departamentos, zonas o córners, o persona a persona con buscador. En la tipo Great Place To Work se eligen las tipologías.
  - **Subir un archivo** solo para esa encuesta (no se guarda en Personas), con la misma pantalla de revisión.
  - Se pueden combinar las dos; los correos repetidos se envían una vez.
  - La parte 2 evalúa al responsable directo de Personas; en tiendas, sin responsable, al Store Manager, y para el Store Manager, a su Regional Manager.
- Los equipos de tienda salen de Personas en todo lo demás (envíos de campañas, Desarrollo retail). «Usuarios y tiendas» lleva a Personas. Si la migración no se ha ejecutado, todo sigue como antes y Personas explica qué falta.
- **Base de datos** (`migracion_0.33.sql`): tabla `empresas` (una fila, preparada para varias empresas), `perfiles.empresa_id`, función `mi_empresa()` y tabla `empleados` con reglas por fila. Copia los equipos que ya había dentro de cada tienda.
- Lectores cargados solo al usarlos desde jsdelivr: `read-excel-file@9.3.17` y `mammoth@1.13.0`.

## 0.32.0 · 18/11/2026 · **SQL: sí** (`supabase/migracion_0.32.sql`) · se despliega la función de correo
- **Encuestas de clima, rehechas.** El apartado se abre con cinco secciones: Nueva encuesta, En curso, Anteriores, Resultados y Modelos de encuesta.
  - **Nueva encuesta**: RR.HH. elige el tipo (de colectivo o tipo Great Place To Work), el colectivo (tiendas, comerciales de campo, oficinas, demostradores en córner), si incluye la evaluación al responsable, a quién va (todas las tiendas, algunas o una lista pegada desde Excel) y el cierre previsto. Resumen al lado con personas, correos y papeletas, y vista previa. Quien responde no elige nada.
  - **En curso / Anteriores**: tarjetas con la participación; el detalle enseña envíos hechos y pendientes, papeletas para imprimir, recordatorio general y participación por tienda o grupo.
  - **Resultados**: clima favorable (% de «A menudo» y «Casi siempre»), valoración global, eNPS, dimensiones, lo mejor y lo peor valorado, apartados en la tipo Great Place To Work, tiendas o grupos, responsables y comentarios. Nada se enseña con menos de 5 respuestas.
  - **Modelos**: las preguntas de los 5 modelos y «Probarla como empleado».
- **Pantalla nueva para quien responde**: una pregunta cada vez, se toca y pasa sola; barra de avance por partes; teclas 1–5 en el ordenador; se guarda en el dispositivo; la parte 2 enseña a quién se evalúa; la abierta pregunta por lo que la persona ha valorado más bajo.
- **Correo con la primera pregunta**: se contesta con un clic y la encuesta se abre con esa respuesta guardada. El botón del correo ya lleva el código (`?codigo=…`), en todos los correos.
- Siempre anónimas: los códigos no llevan nombre. La encuesta guarda a quién se ha invitado (para pendientes y recordatorios), nunca qué código recibió cada persona.
- Las encuestas creadas antes siguen abriéndose con su pantalla de siempre.

## 0.31.0 · 17/11/2026 · **SQL: no** · se despliega la función de correo
- **Correo nuevo, adaptado a cada tipo**: encuesta de clima (con nombre o anónima), formación, prueba, incorporación, salida, Mystery Shopper y Talent Review.
  - Cada uno con su asunto, etiqueta, texto, botón («Responder la encuesta», «Empezar la formación», «Valorar a mi equipo»…) y una franja de datos: duración, preguntas, nota para aprobar, certificado, personas a valorar o fecha límite.
  - Código destacado, «Cómo funciona» en tres pasos y firma con el cargo de quien envía (Recursos Humanos o Regional Manager).
  - Si ya se había enviado, sale como recordatorio («Todavía no consta como hecho…»).
  - Se adapta al móvil y lleva versión de solo texto.
- **Envío a muchas personas a la vez** (encuestas, formaciones y pruebas): todas las tiendas, las tiendas que se marquen o persona a persona.
  - Toma a las personas con correo de la ficha de equipo de cada tienda, crea los códigos que falten y envía los que aún no han salido. Enseña antes cuántos recibirán el correo, cuántos ya lo tienen, cuántos han respondido y cuántos no tienen correo.
  - **Anónimas**: cada persona recibe un código sin su nombre. La plataforma no guarda qué dirección recibió cada código; este navegador recuerda a qué direcciones ya se envió, para no repetir. Recordatorio general sin código.
  - Se envía en lotes de 100 (API por lotes del proveedor). Con el plan gratuito salen 100 correos al día: al llegar al tope se avisa y lo que falta queda pendiente para otro día.
- Demostración: las tiendas tienen equipos de ejemplo (nombres inventados, correos en ejemplo.com) y el envío se simula.

## 0.30.0 · 16/11/2026 · **SQL: no**
- **Avisos de lo que se completa**: campana arriba a la derecha con lo último que se ha terminado (encuestas de clima, formaciones con su nota y entregas del Talent Review). Marca lo que no has visto, lleva al sitio al pulsar y, con la sesión abierta, mira cada minuto y avisa abajo si llega algo nuevo.
  - RR.HH. ve todo; el Regional Manager, lo de sus tiendas.
  - Las encuestas anónimas salen agrupadas por campaña, sin hora ni tienda, para no poder deducir quién ha respondido.
  - «Visto» se guarda en el navegador de cada usuario.
- **Informes del Talent Review**, para RR.HH. y para quien evalúa con su código:
  - **Informe por equipo**: cifras, 9-Box y riesgo × impacto con nombres, fortalezas y áreas de mejora, resumen por persona, prioridad de retención, planes y sucesión.
  - **Informe por persona**: la ficha ejecutiva completa.
  - Quien evalúa los abre con el botón «Informes»: el del equipo cuando todas sus fichas están completas (igual que el mapa) y el de cada persona en cuanto su ficha está completa.
  - En el panel de RR.HH.: pestañas «Informe por equipo» e «Informe por persona», botón «Informe» en Recepción e impresión del equipo con todas sus fichas.
- **★ Datos y plan de acción** añade «Todos los Talent Review» (un resumen por responsable) y la tabla completa de todas las personas valoradas.
- La impresión de fichas e informes sale siempre en tema claro.

## 0.29.0 · 16/11/2026 · **SQL: no**
- **Formación de IA con el curso de Vigente**: «Inteligencia artificial en el trabajo».
  - 9 módulos del Reglamento europeo de IA, obligatorios, y 4 opcionales de IA en el trabajo (comité, derecho individual, igualdad, Portugal). Cada módulo tiene tres preguntas que hay que acertar; si falla, ve las explicaciones y corrige.
  - Examen final de 12 preguntas, que se aprueba con 9. Al aprobar, la persona descarga su certificado, con el código de su invitación como referencia.
  - Se envía con el **mismo sistema de códigos** que las encuestas: Formación de IA → Enviar. La nota llega a Seguimiento con su nota de corte (75 %).
  - El avance de los módulos se guarda en el dispositivo de la persona, para que pueda dejarlo a medias.
  - RR.HH. puede abrir el curso desde «Cursos» como vista previa, sin enviar nada.
- Contenido en `ia_datos.js`, generado desde `lib/content.mjs` de Vigente (versión 2026.10.1, verificado a 3 de octubre de 2026). El reproductor está en `ia.js`.
- Los cursos de tienda (Circuito, KPIs, Visual, P&L, Equipos y Un turno seguro) quedan **ocultos**: no aparecen en el catálogo ni al crear campañas, pero las campañas antiguas siguen funcionando.
- «Para hoy» ya no avisa de formaciones pendientes del propio administrador.

## Cómo numerar
- Cambio de textos o estilos: sube el tercer número (0.9.1).
- Apartado nuevo o cambio de funcionamiento: el segundo (0.10.0).
- Cuando entre en producción con datos reales: 1.0.0.

## 0.36.2 · 19/11/2026 · **SQL: no**
Scorecard más fácil de leer (opción A «Continuidad»). El cálculo no cambia.
- Resultados de tienda: cada KPI con objetivo lleva una barra de consecución (del 90 % al 110 %, con una raya en el 100 %), en verde si el factor es 1 o más y en ámbar si es menor. Debajo, una línea explica desde qué consecución el factor llega a 1.
- El factor se ve como etiqueta.
- Valoración cualitativa: debajo de cada ítem valorado aparece su nivel en palabras («En línea», «Por encima»…), sin tener que abrir el detalle.

## 0.37.0 · 19/11/2026 · **SQL: sí** (`migracion_0.37.sql`, opcional: nombres de tienda)
Fase 1 del análisis completo (limpieza) y la parte de la fase 2 que no depende del DPO.

Seguridad
- Los códigos de invitación se generan con el generador seguro del navegador (`crypto.getRandomValues`), no con `Math.random`.
- Nueva función `crear-cuenta`: crea las cuentas de acceso y solo la puede usar RR.HH. El alta de un usuario y el alta masiva la usan. Con ella desplegada, se puede **desactivar el registro público** en Supabase (Authentication → Sign In / Providers → «Allow new users to sign up»). Si la función no está, se usa el registro público como antes.
- Política de contenido (CSP) y de referente en `index.html`: scripts solo de este sitio y de jsdelivr, conexiones solo a Supabase, y los enlaces con código no se pasan a otros sitios. Se quitan los dos manejadores `onclick`/`onsubmit` escritos en el HTML.
- Fuera del repositorio `supabase/usuarios_reales.md` (nombres y cargos reales). Sigue en el historial de git.
- Las fotos de `img/` (tiendas reales, apartado PRL oculto) ya no se publican en la web.

Privacidad
- Quien entra con código ve un aviso de privacidad (es, en, fr) y un enlace a la nueva página `privacidad.html`. La pantalla de acceso enlaza también a ella.
- `privacidad.html`: responsable, encargado, datos y bases legales, encuestas anónimas, decisiones automatizadas, dónde se guardan, plazos y derechos. Los huecos se rellenan con `APP_CONFIG.legal` en `config.js` (`responsable`, `encargado`, `contacto`, `conservacion`, `validado`). Pendiente de validar por el DPO.
- Las exportaciones (consolidado del Scorecard, plantilla, equipo de tienda, formaciones, maestro de Talent Review, contraseñas del alta masiva) quedan en Actividad.

Marca y textos
- Tiendas llamadas por la ciudad («A Coruña», «Mallorca 2»…) en `CONFIG.red`. Al importar personas se siguen reconociendo los nombres de los ficheros de la empresa (`alias`). `migracion_0.37.sql` cambia los nombres en la base de datos, solo donde siguen con el nombre original.
- Ítems del Scorecard sin marcas: «Formación de producto», «Participación del equipo en la plataforma de formación», «Escaparate alineado con el plan comercial», «Organización y limpieza … y gasto de material». «Demos en tienda» pasa a «Atención y asesoramiento al cliente» (mismo peso, 10 %).
- La encuesta «tipo Great Place To Work» pasa a llamarse «de cultura y confianza».
- Portada: Clima ya no dice que siempre es anónima; Scorecard cuenta seguimientos y cierres (no fichas de talento); Desarrollo dice si hay ciclo; Personas, para el RM, habla solo de la plantilla de sus tiendas.
- Portada del RM: «Para hoy» va antes que las tiendas, con una línea que explica las tres marcas de cada tienda.
- Ficha de tienda del RM: ya no muestra Talent Matrix, Onboarding ni Offboarding, que están ocultos.

Experiencia
- Ningún `alert()` ni `confirm()` del navegador: todo usa el modal propio (`avisar()` y `confirmar()`). Borrar una tienda pide escribir ELIMINAR.
- El selector de idioma solo aparece en el acceso y en las pantallas de invitado; dentro, todo en español.

Calidad
- `pruebas/humo.py`: entra en la demo como RR.HH. y como RM, recorre cada apartado y pestaña, abre la pantalla de código y la página de privacidad, y falla si hay errores o alguna marca en pantalla.
- `publicar-pages.yml` comprueba la sintaxis de todos los ficheros y pasa la prueba de humo antes de publicar. Si falla, no se publica.

## 0.38.0 · 20/11/2026 · **SQL: sí** (`migracion_0.38.sql`, para «Tus datos»)
Los tres prototipos aprobados: transparencia en las cifras, copiloto del manager y «Tus datos».

«¿De dónde sale?» (`explica.js`)
- Scorecard: botón en el panel del bonus. Abre el cálculo paso a paso con los datos reales: base (bonus con la puntuación máxima ÷ 2 × periodo trabajado), media por bloque del cualitativo, tabla de KPIs con peso × factor, mínimos de cada bloque, total y nota. Al pie, de dónde vienen los datos: quién validó los objetivos y cuándo, quién valoró, cuántas evidencias y si está cerrada.
- Clima: el mismo botón en «Clima favorable» y en cada dimensión. Explica cuántas respuestas cuentan, cuántas son favorables y la regla de las 5 respuestas.
- Usa las mismas funciones que la pantalla, así que no puede contradecirla.

Copiloto del manager (`copiloto.js`)
- Botón «Preparar la conversación» en el bloque Conversación del Scorecard.
- Borrador **hecho con reglas, sin IA**: resumen en dos frases, lo que va bien (valoraciones de 1,5 o más con su evidencia, KPIs sobre el 100 %), temas para hablar (KPIs con factor menor que 1 y cuánto valdría subirlos, valoraciones bajas o en línea con más peso, la dimensión de clima más baja de la tienda), preguntas y un plan editable.
- «Llevar el plan a la conversación» lo añade a «Plan de mejora acordado» y queda en Actividad.
- Clima de la tienda solo con 5 respuestas o más. No usa bajas, respuestas individuales, comentarios con nombre ni otras tiendas.

«Tus datos» (`misdatos.js`, `migracion_0.38.sql`)
- Cada persona de la plantilla puede ver con un código personal su ficha, sus evaluaciones cerradas del Scorecard, si está en un Talent Review, sus formaciones y encuestas con nombre, quién puede ver cada cosa y quién ha abierto su ficha en los últimos 90 días. Puede descargarlo todo. Las encuestas anónimas no aparecen, y se explica por qué.
- Se entra por la misma puerta del código. El código lo genera la base de datos (`datos_codigo_nuevo`) y solo se guarda su huella SHA-256.
- RR.HH. lo envía desde Personas: en la ficha de cada persona («Enviar su acceso») o a todas las que aún no lo tienen («Enviar «Tus datos»»). Nuevo tipo de correo `datos` en `enviar-invitacion`, que comprueba el código contra su huella antes de enviarlo.
- Registro de accesos: abrir la ficha de una persona en Personas o en el Scorecard queda en `accesos_ficha` (una vez por persona, usuario, día y apartado).
- Desarrollo guarda el vínculo con la persona de la plantilla (`id_empleado`) al crear equipos desde Personas.
- `privacidad.html` lo menciona.

## 0.39.0 · 20/11/2026 · **SQL: no**
Pruebas de capacidad: siete minijuegos propios para selección y desarrollo, con envío por código y resultados por persona.

Las pruebas (`capacidad.js`)
- **Ruta de reposición** (planificación): llevar un carro que no frena hasta el punto de entrega con el mínimo de movimientos. Cinco almacenes generados al azar, siempre con solución y con el mínimo calculado.
- **Memoria con interrupciones** (memoria de trabajo): repetir una secuencia de señales después de decir si un número es par o impar.
- **Clasificador** (atención y flexibilidad): clasificar por forma o por color cuando la regla cambia sin avisar. Mide aciertos, rapidez y el coste del cambio.
- **Caja rápida** (cálculo aplicado): cambio, descuentos, promociones y totales, con 30 segundos por pregunta. Los importes siempre salen en céntimos exactos.
- **Patrones** (razonamiento abstracto): matrices de 3 × 3 de fácil a difícil, generadas cada vez.
- **Minicaso: qué local abrir** (análisis de datos): plano y dos pestañas de datos; la ubicación con más ventas nunca es la de más beneficio.
- **Bandeja de entrada** (priorización): ordenar siete tareas por impacto, fecha y esfuerzo.
- Baterías: **Retail** (ruta, memoria, caja y clasificador, 15 min) y **Oficina y especialistas** (patrones, minicaso, bandeja y memoria, 21 min), o a medida.
- Opción de **tiempo adicional del 50 %** para adaptar las pruebas.
- Cada código genera ejercicios distintos, así que no sirve pasarse las respuestas.

Apartado «Pruebas de capacidad» (`capacidad_app.js`, solo RR.HH.)
- Nuevas pruebas: batería, destinatarios (personas de la plantilla, elegidas una a una, o una lista de candidatos «Nombre; correo»), nombre, cierre y vista previa del correo.
- En curso y resultados: puntuación de 0 a 100 por prueba e índice medio, reinicios, informe por persona (cada prueba con sus indicadores y su tabla), CSV, enviar pendientes, recordar y cerrar o reabrir.
- Las pruebas: catálogo con vista previa para probar cada una.
- Aviso fijo: sin baremo, las puntuaciones solo sirven para comparar dentro de una campaña. Antes de usarlas en selección real hace falta un piloto, un estudio de sesgos y el visto bueno del DPO. Para candidatos externos, además, el aviso de privacidad.

Quien hace las pruebas
- Entra por la misma puerta del código. Ve la lista de pruebas, las hace seguidas y puede descansar entre una y otra. El avance se guarda en su navegador; si recarga a mitad de una prueba, esa prueba empieza de nuevo y queda anotado.
- No ve su puntuación. Al terminar se envía todo con `invitacion_responder`.
- Pantallas solo en español por ahora.

Correo
- Nuevo tipo `capacidad` en la plantilla y en `enviar-invitacion` (se elige por la plantilla de la campaña `cap`).

Sin migración: son campañas de tipo `psico` con plantilla `cap`; Formación y sus contadores no las mezclan con las pruebas situacionales.

## 0.40.0 · 25/11/2026 · **SQL: sí** (`migracion_0.40.sql`, justo después de publicar)
Pippole pasa a ser un producto sin cliente: fuera todo el contenido del primer cliente.

Quitado
- **Process Book y Políticas** (apartado, contenido base y motor de fichas: `docs.js`, `docs_base.js`).
- **Fotos de tienda** (`img/`) y el escape room de PRL que las usaba (`escape.js`).
- **Circuito de Venta**: guiones, preguntas por familia, argumentos por producto (`curso_datos.js`) y el juego «Un turno en la tienda» (`arcade.js`).
- **Enlace a la herramienta interna** del cliente, de `config.js` y de la portada.
- Su nombre en la pregunta de eNPS y en la de recomendación de la encuesta de salida: ahora dicen «esta empresa».
- Su nombre y sus marcas en el código, en la documentación (README, CLAUDE.md, este CHANGELOG, migraciones antiguas) y en la prueba de humo.

Cambiado
- **Red de tiendas de ejemplo**: 12 tiendas ficticias (8 en España, 4 en Portugal) en lugar de la red real. La demo las usa.
- **Dominio interno de los usuarios**: `usuarios.pippole.es`. Las cuentas que ya existen se pasan al dominio nuevo con `migracion_0.40.sql`; hasta ejecutarla no se puede entrar con usuario. Las contraseñas no cambian.
- `migracion_0.37.sql` deja de hacer nada (renombraba las tiendas de la red real).
- README reescrito para Pippole.
- Los cursos de tienda (KPIs, Visual, P&L, Equipos) siguen en el código, ocultos y sin referencias al cliente.


## 0.41.0 · 29/11/2026 · **SQL: no**
Portada pública: www.pippole.es ya no abre en la pantalla de acceso, sino en una página que explica qué es Pippole.

Añadido
- **`inicio.js`**: portada pública (`pantallaInicio()`, acciones `ACCIONES_INICIO`). Cabecera con «Tengo un código» y «Entrar»; presentación; «Qué hace» con los seis apartados visibles; «Cómo funciona» en tres pasos; «Privacidad»; pie con el aviso de privacidad. Estilos con prefijo `.lp-` al final del `<style>` de `index.html`.
- La prueba de humo revisa la portada: que se pinta, que «Entrar» lleva al acceso y que `?demo` y `?codigo=` no pasan por ella.

Cambiado
- **`arrancar()` (app.js)**: sin sesión pinta la portada. Va directo al acceso si es la demo (`?demo`) o si `inicio.js` no ha cargado. Con sesión, con `?codigo=…` y sin configurar, todo sigue igual.
- «Entrar» no cambia de página: pinta `pantallaLogin()`, con su selector de idioma y su pie legal.

Pendiente
- La portada está **solo en español**; el acceso y las pantallas de invitado siguen en es, en y fr. Si se traduce, los textos pasan a `i18n.js`.
- El alta de cuentas sigue como estaba: las crea RR.HH. No hay registro público; está por decidir su alcance.

## 0.42.0 · 29/11/2026 · **SQL: no**
Acceso gratuito: desde la portada, cualquiera crea su propia Pippole en dos campos y entra al momento.

Añadido
- **`prueba.js`**: espacio de prueba gratuito. Formulario con el nombre de la empresa y el número de tiendas (1–24), y entra como RR.HH. en una plataforma completa con datos de ejemplo. `?prueba` reconstruye el espacio al recargar; en una pestaña nueva enseña el formulario.
  - Va sobre el cliente de demostración (`demo.js`), con los datos en `sessionStorage`. **No toca la base de datos, no crea cuentas y no guarda datos personales.**
  - Con más de 6 tiendas, el 30 % se asignan a la segunda zona, para que se vea el papel del Regional Manager.
  - `pruebaBarra()` sustituye el aviso de la barra superior: nombra el espacio y recuerda que no se suban datos reales.
- **`supabase/MULTICLIENTE.md`**: el diseño que el `CLAUDE.md` pide antes de tocar la base de datos, con la tabla de qué vería hoy un administrador ajeno.
- La prueba de humo revisa el espacio: que se crea, que entra y que la red tiene las tiendas pedidas.

Cambiado
- La llamada principal de la portada pasa a ser «Crear mi espacio de prueba»; «Ver la demostración» queda como secundaria.

Por qué no hay registro con cuenta
- Las reglas por fila son de una sola empresa: salvo `empresas`, `empleados` y `resenas_sitios`, el resto de tablas filtran por rol, no por `empresa_id`. Un segundo administrador vería las tiendas, las campañas, las invitaciones con sus respuestas (anónimas incluidas) y la revisión de talento de la primera empresa. Abrir el alta sin rehacer antes esas políticas sería una fuga de datos entre clientes. El detalle y el trabajo necesario están en `supabase/MULTICLIENTE.md`.
