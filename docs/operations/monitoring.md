# Monitorización — NeoTech ZGZ

**Implementación:** `.github/workflows/monitor-neotech.yml`  
**Frecuencia:** cada 15 minutos y manual mediante `workflow_dispatch`.  
**Coste:** GitHub Actions; sin proveedor adicional.  
**Canal de alertas:** GitHub Issues y notificaciones de GitHub.  
**Destinatario:** cuenta `@Jasondevtech276`, asignada automáticamente a la incidencia.  
**Credencial:** `GITHUB_TOKEN` efímero generado por GitHub Actions, limitado por permisos del workflow a `contents: read` e `issues: write`. No se almacena PAT ni webhook secreto.

## Comprobaciones

- `https://neotechzgz.vercel.app/api/health` devuelve JSON válido con `ok=true`.
- DNS resuelve el host.
- El certificado TLS tiene más de 21 días hasta caducidad.
- Se comprueban HSTS, nosniff y X-Frame-Options DENY.

## Alertas y recuperación

Cuando falla una comprobación, el workflow crea una incidencia de GitHub o comenta en la incidencia abierta existente, asignándola a `@Jasondevtech276`. La ejecución y el commit quedan enlazados en la incidencia.

Cuando las comprobaciones vuelven a pasar, el workflow añade un comentario de recuperación. La incidencia no se cierra automáticamente: requiere revisión del titular.

No se configura un webhook externo. El canal es GitHub Issues; la entrega final de notificaciones depende de las preferencias de notificación de GitHub del destinatario.

## Validación de canal

- Ejecución programada en `main`: run `47325968441`, resultado `success`.
- Prueba controlada de fallo: run `47346528574`; se creó la incidencia #120 y se asignó a `@Jasondevtech276`.
- Prueba de recuperación: run `47346663004`; se añadió comentario de recuperación a la incidencia #120.
- La incidencia #120 corresponde exclusivamente a la prueba de canal, no a una caída real.

## Límites

- El endpoint actual es de liveness; no verifica Postgres, Auth, Stripe, EmailJS ni Upstash.
- No sustituye a Vercel Observability, alertas de Stripe ni métricas de proveedores.
- Las ejecuciones programadas de GitHub pueden retrasarse; no constituyen un SLA.
