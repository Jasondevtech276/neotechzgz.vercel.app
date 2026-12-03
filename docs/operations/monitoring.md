# Monitorización básica — NeoTech ZGZ

**Implementación:** `.github/workflows/monitor-neotech.yml`  
**Frecuencia:** cada 15 minutos y manual.  
**Coste:** GitHub Actions; sin proveedor adicional.  
**Alcance:** disponibilidad HTTP, DNS y TLS del dominio público.

## Qué comprueba

- `https://neotechzgz.vercel.app/api/health` devuelve JSON válido con `ok=true`.
- DNS resuelve el host.
- El certificado TLS no está dentro de los 21 días previos a caducidad.

## Alertas

El workflow falla cuando una comprobación falla. GitHub puede notificar el fallo según las preferencias de notificación del titular y del repositorio. Activar notificaciones de fallos de Actions en GitHub.

## Límites

- El endpoint actual es de liveness; no verifica Postgres, Auth, Stripe, EmailJS ni Upstash.
- No sustituye a Vercel Observability, alertas de Stripe ni métricas de proveedores.
- No hay un canal de alerta externo configurado. No añadir webhooks, correos o servicios de pago sin definir destinatario, consentimiento y credenciales.
- Las ejecuciones programadas de GitHub pueden retrasarse; no constituyen un SLA.
