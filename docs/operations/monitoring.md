# Monitorización y alertas — NeoTech ZGZ

**Implementación:** `.github/workflows/monitor-neotech.yml`  
**Frecuencia:** cada 15 minutos, además de `push` al actualizar el workflow y ejecución manual.  
**Coste adicional:** sin proveedor de monitorización externo.  
**Canal de alertas:** GitHub Issues del repositorio.  
**Destinatario:** `Jasondevtech276` (asignatario del issue).  
**Credencial:** `GITHUB_TOKEN` de corta duración creado por GitHub Actions, limitado a `issues: write`; no se almacena PAT ni secreto externo.

## Comprobaciones

- `https://neotechzgz.vercel.app/api/health` devuelve JSON válido con `ok=true` y `service=neotechzgz`.
- Las cabeceras HSTS, `X-Content-Type-Options: nosniff` y `X-Frame-Options: DENY` están presentes.
- DNS resuelve el host público.
- El certificado TLS tiene más de 21 días antes de caducar.

## Comportamiento de alertas

- Un fallo abre o actualiza un único issue `[NeoTechZGZ] Monitor de disponibilidad` y lo asigna a `Jasondevtech276`.
- Una ejecución posterior correcta cierra el issue incidente.
- La ejecución manual admite `test_alert=true`, que crea un issue `[NeoTechZGZ] Prueba del canal de alertas` asignado al mismo destinatario. Debe ejecutarse una vez manualmente y cerrarse después de comprobar la notificación.
- El workflow no utiliza webhooks externos, correo ni tokens persistentes.

## Límites y operación

- El workflow cubre liveness, DNS, TLS y cabeceras; no demuestra la salud interna de PostgreSQL, Stripe, EmailJS o Upstash.
- Las notificaciones se entregan a través de GitHub. La recepción por email o móvil depende de las preferencias de notificación configuradas en la cuenta destinataria.
- GitHub programa los cron en UTC y puede retrasar ejecuciones; no ofrece un SLA de exactitud de 15 minutos.
- Los permisos de escritura se limitan al job `notify`; el job de comprobaciones conserva `contents: read`.
