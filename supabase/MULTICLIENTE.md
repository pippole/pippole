# Pippole multicliente · diseño previo al alta pública

Escrito el 29/11/2026, en la 0.42.0. Responde a lo que el `CLAUDE.md` pide
antes de tocar la base de datos. **Nada de esto está construido ni ejecutado.**

## Por qué no se puede abrir el registro hoy

Las reglas por fila de `schema.sql` son de **una sola empresa**. Solo tres
tablas filtran por `empresa_id` (`empresas`, `empleados`, `resenas_sitios`);
las demás filtran por rol. La condición típica es `mi_rol() = 'admin'`, sin
más. Es correcto mientras haya un único administrador, y es una fuga de datos
en cuanto haya dos.

Si hoy se diera de alta un segundo administrador, vería de la primera empresa:

| Tabla | Política actual | Qué vería un admin ajeno |
|---|---|---|
| `tiendas` | `mi_rol() = 'admin'` | Todas las tiendas, objetivos, resultados y bonus |
| `campanas` | `mi_rol() in ('admin','rm')` | Todas las encuestas y sus configuraciones |
| `invitaciones` | `mi_rol() = 'admin'` | Todos los códigos y **todas las respuestas**, incluidas las anónimas |
| `dr_ciclos`, `dr_evaluadores`, `dr_personas`, `dr_decisiones` | `mi_rol() = 'admin'` | La revisión de talento entera: 9-Box, riesgo de salida, sucesión |
| `perfiles` | `mi_rol() = 'admin'` | Los usuarios de todas las empresas |
| `documentos` | `mi_rol() in ('admin','rm')` | Toda la documentación |
| `actividad` | `mi_rol() = 'admin'` | El registro de actividad completo |
| `accesos_ficha` | (vía funciones) | Revisar junto con `mis_datos` |

Es el peor fallo posible en una plataforma de RR.HH.: datos de talento y
encuestas anónimas de una empresa visibles para otra. Por eso la 0.42.0 ofrece
un **espacio de prueba sin base de datos** (`prueba.js`) y no un alta real.

## Trabajo mínimo para un alta pública segura

1. **`empresa_id` en todas las tablas de arriba**, `not null`, con
   `default public.mi_empresa()` y `references public.empresas(id) on delete cascade`,
   como ya hacen `empleados` y `resenas_sitios`.
2. **Reescribir cada política** añadiendo `empresa_id = public.mi_empresa()` a
   la condición que ya tenga. El rol sigue decidiendo *qué* puede hacer cada
   uno; la empresa decide *sobre qué filas*.
3. **Revisar las funciones `security definer`**, que se saltan las reglas por
   fila: `invitacion_abrir`, `invitacion_responder`, `dr_abrir`, `dr_guardar`,
   `dr_alta`, `dr_entregar`, `mis_datos`, `registrar_acceso`,
   `datos_codigo_nuevo`, `red_kpis`, `admin_cambiar_password`. Cada una tiene
   que comprobar que la fila a la que llega pertenece a la empresa de quien
   llama; las de código, que el código pertenece a la empresa de la campaña.
   `admin_cambiar_password` es la más delicada: hoy un admin puede cambiar la
   contraseña de cualquier usuario.
4. **Unicidad por empresa**: los códigos de invitación (`XXXX-XXXX`) y los
   códigos de tienda tienen que ser únicos por empresa, no globales.
5. **Alta**: función `security definer` que, en una transacción, cree la
   `empresa`, el `perfil` de administrador y su configuración inicial. Nunca
   desde el cliente.
6. **Límites**: altas por IP y por hora, verificación de correo obligatoria, y
   un tope de filas por empresa en el plan gratuito.

## Lo que hay que decidir antes (preguntas del CLAUDE.md)

- **¿Una instancia o un proyecto de Supabase por cliente?** Una instancia con
  `empresa_id` es lo barato y lo que encaja con el esquema actual. Un proyecto
  por cliente aísla de verdad y evita que un fallo de una política lo rompa
  todo, pero multiplica el coste y el despliegue. Recomendación: una instancia
  mientras no haya datos reales; un proyecto por cliente cuando los haya.
- **¿Dónde vive la configuración?** Hoy `CONFIG.red` y `CONFIG.bonus` están en
  `engine.js`, en el navegador. Con varias empresas tienen que pasar a
  `empresas.config` y cargarse al entrar.
- **¿Qué apartados son opcionales por cliente?** Hace falta una lista de
  módulos activos por empresa, en vez de `MODULOS_OCULTOS` global.

## Y antes de cualquiera de las dos cosas: el encaje legal

Un alta abierta convierte a Pippole en **encargado del tratamiento** de datos
de empleados de empresas desconocidas. El `CLAUDE.md` ya lo marca como no
negociable: contrato de encargado (RGPD art. 28), registro de tratamientos
(art. 30), plan de pago con copias de seguridad, y EIPD probable para la
matriz de talento. Mientras eso no exista, el alta solo puede dar acceso a un
espacio con datos ficticios, que es justo lo que hace la 0.42.0.

Dos caminos posibles cuando se quiera dar el paso:

- **Prueba primero, contrato después.** Cualquiera se registra, pero su espacio
  queda marcado como prueba y la importación de personas está cerrada hasta
  que se firme. Requiere todo el trabajo de aislamiento de arriba.
- **Alta bajo aprobación.** Un formulario de «solicitar acceso» y el alta la
  haces tú con la función `crear-cuenta` que ya existe. No requiere el
  aislamiento inmediato si de momento sigue habiendo una sola empresa, y es
  con diferencia lo más rápido y lo más seguro.
