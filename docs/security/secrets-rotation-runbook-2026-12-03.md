# Inventario y rotación de credenciales — 3 de diciembre de 2026

**Regla:** no mostrar, copiar, exportar ni introducir valores secretos en Git, tickets, logs o conversaciones. Este inventario contiene únicamente nombres, destinos y decisiones.

## Estado de Vercel

Consulta de solo lectura al proyecto `neotechzgz`:
- 48 entradas de variables de entorno.
- Los metadatos devuelven `securityIssues=[]` para las 48 entradas.
- Las variables de servidor sensibles inspeccionadas figuran como `visibility=secret`; no se han leído valores.
- El informe de octubre que marcaba 12 variables como `readable-secret` está obsoleto frente a los metadatos consultados el 03-12-2026.
- Algunas variables son públicas por diseño (`NEXT_PUBLIC_*`) y no deben contener claves privadas.

## Variables activas — no eliminar

| Variable | Entorno observado | Acción |
|---|---|---|
| `SUPABASE_SECRET_KEY` | Production y Development | Mantener Sensitive; servidor únicamente. Rotar solo ante exposición confirmada y coordinando todos los despliegues. |
| `STRIPE_SECRET_KEY` | Production y Preview de rama de pruebas | Mantener Sensitive. No copiar entre Live/Test. |
| `STRIPE_WEBHOOK_SECRET` | Production, Development y Preview | Mantener Sensitive; verificar correspondencia con el endpoint específico antes de rotar. |
| `EMAILJS_PRIVATE_KEY` | Production | Mantener Sensitive; servidor únicamente. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Todos los entornos | Mantener; restringir el token a la base de rate-limit y rotar con solapamiento. |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Todos / Production | Alias de compatibilidad leídos por rate-limit; no eliminar hasta retirar el fallback del código y validar Preview. |
| `STRIPE_MCP_KEY` | Development | No se ha encontrado uso en el código de la web. Puede pertenecer a la integración MCP; confirmar el consumidor antes de revocar. |
| `NVIDIA_API_KEY` | Development | Integración del agente/entorno de desarrollo; fuera del runtime web. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Production, Preview y Development | Configuración pública. No confundir la publishable key con una secret key. |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` | Todos los entornos | Identificadores/configuración pública. El ID universal queda como fallback temporal. |

## Variables sin referencias en el código actual — candidatas a retirada manual

La búsqueda del repositorio no encontró consumidores para:
- `CRON_SECRET` (Production): el consumidor era la ruta de purga eliminada en la rama de remediación. Retirar después de merge y deployment, y comprobar que no existe otro consumidor.
- `CRON_SECRET_NEXT` (Development): no hay referencia actual en código.
- `REDIS_URL`, `KV_URL`, `KV_REST_API_READ_ONLY_TOKEN` (Development): no aparecen en los consumidores actuales de rate-limit.
- `SUPABASE_URL_2`, `SUPABASE_PUBLISHABLE_KEY_2`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Development): la configuración actual declara una única fuente de verdad y no lee estos alias.
- `SERVICE_ROLE` (Development): el código usa `SUPABASE_SECRET_KEY`; el alias `SERVICE_ROLE` está expresamente excluido.
- `VERCEL_AI_GATEWAY_KEY` (Production): no se encontró referencia en el código de la aplicación.
- `DATABASE_URL` (todos los entornos): no se encontró referencia en el repositorio. Confirmar que no lo consume una integración externa o tarea manual antes de retirarlo.

**Limitación:** el conector Vercel disponible permite inspeccionar metadatos, pero no ofrece una operación de borrado de variables en esta sesión. No se ha modificado ninguna variable. El titular puede eliminarlas desde Project → Settings → Environment Variables después de verificar el alcance anterior.

## Rotación coordinada

### Stripe
1. Identificar endpoint autoritativo en Dashboard y revisar entregas recientes.
2. En Test, crear endpoint nuevo y actualizar el secreto correspondiente en Preview.
3. Probar firma válida, firma inválida, modo incorrecto, duplicado, reintento y eventos fuera de orden.
4. En Live, preparar endpoint de sustitución y secreto nuevo; desplegar el valor correcto sin imprimirlo.
5. Confirmar entregas correctas antes de desactivar endpoints antiguos.
6. No desactivar los dos destinos duplicados ni el endpoint Supabase legado hasta revisar su historial y su proyecto de destino.

### Supabase
1. Mantener `SUPABASE_SECRET_KEY` en servidor y verificar que la aplicación usa el proyecto canónico.
2. Crear nueva secret key solo desde el Dashboard y actualizar Preview primero.
3. Probar Auth, operaciones administrativas y webhooks.
4. Retirar la anterior después de confirmar el nuevo despliegue.

### EmailJS
1. Mantener `EMAILJS_PRIVATE_KEY` Sensitive y solo Production.
2. Rotar desde el panel EmailJS y actualizar Vercel inmediatamente después.
3. Probar únicamente con destinatario del titular y datos sintéticos.
4. Nunca utilizar la clave privada en el navegador ni en variables `NEXT_PUBLIC_*`.

### GitHub PAT histórico
- Hay un candidato histórico documentado en el repositorio.
- El titular indicó que lo revocó, pero el conector no permite verificar su estado actual.
- PR #104 añade escaneo Gitleaks de historial completo y sigue pendiente de integración.
- No reescribir el historial remoto ni hacer force-push sin un plan coordinado de forks, clones, ramas, tags y referencias.

## Criterio de cierre

Una credencial se considera resuelta solo cuando se demuestra una de estas condiciones:
- revocación confirmada por el proveedor;
- rotación y prueba del consumidor;
- eliminación de la variable tras verificar que no tiene consumidores;
- o justificación documentada para mantenerla.

No se considera resuelta por renombrar una variable ni por ocultar su valor en la interfaz.
