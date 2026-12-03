# Estado de remediación integral — 3 de diciembre de 2026

**Repositorio:** `Jasondevtech276/neotechzgz.vercel.app`  
**Rama:** `security/remediation-2026-12-03`  
**Base:** `1d2a35c96ce0b6d8577d2175289086ba7e8467cc`  
**Alcance:** cambios en rama aislada; no se ha fusionado ni desplegado a Production.

## Resumen ejecutivo

La infraestructura principal está activa, pero el proyecto no está listo para activar pagos ni para declarar recuperación ante desastres. La remediación separa lo que ya está protegido de lo que requiere acceso al panel o aprobación jurídica.

## Supabase — RLS y privilegios

Proyecto canónico confirmado: `qkzmpxyefuqdhyxwfjcw`, región `eu-west-2` (Londres, Reino Unido), PostgreSQL 17.

Consulta en vivo del catálogo:
- RLS habilitado en las tablas públicas de aplicación inspeccionadas.
- Políticas observadas: `profiles` 2; `quotes` 3; `payments` 1; `quote_status_history` 2; `support_tickets` 2.
- `stripe_invoices` y `stripe_webhook_events`: RLS habilitado, cero políticas de cliente y sin grants para `anon`/ `authenticated`. Es correcto mantenerlas cerradas; no añadir políticas públicas.
- `anon`: sin SELECT/INSERT/UPDATE/DELETE en las tablas examinadas.
- `authenticated`: SELECT limitado por RLS; no puede escribir en ledger financiero. En `profiles`, puede actualizar solo `display_name`, no `is_admin` ni `deleted_at`.
- `support_tickets`: INSERT por columnas `user_id`, `subject`, `message`; no puede asignar `status` ni timestamps. RLS limita las filas al usuario.
- `service_role` conserva acceso privilegiado y omite RLS: mantener su clave solo en servidor.
- Trigger de evento `rls_auto_enable`: habilita RLS en tablas nuevas de `public`; función `SECURITY DEFINER` con `search_path=pg_catalog` y esquema objetivo limitado a `public`.

**Resultado:** no se aplican cambios SQL porque los grants y políticas observados son coherentes con el modelo de acceso. Añadir políticas genéricas o forzar RLS sin una prueba de arquitectura podría abrir datos o romper tareas administrativas.

**Incidencia de administración:** existen 3 perfiles y 0 con `is_admin=true`. No promover ninguna cuenta automáticamente; el titular debe identificar la cuenta administrativa legítima.

**Limitación de plan:** la protección de contraseñas filtradas de Supabase Auth está desactivada y el panel indicó que requiere Pro. No se ha intentado eludir esa limitación.

## Supresión de cuentas

- `vercel.json` no contiene cron.
- La ruta `app/api/cron/purge-accounts/route.ts` seguía accesible manualmente y contenía un plazo fijo de 60 días, anonimización y borrado de Auth.
- En esta rama se elimina la ruta.
- `app/api/account/route.ts` ahora registra la solicitud, desactiva el acceso, intenta cancelar suscripciones asociadas y devuelve `202 pending_manual_review`. No elimina Auth, no anonimiza y no comunica un plazo fijo.
- Se actualizan las pruebas para impedir la reintroducción de la purga.

**No desplegado:** la eliminación de la ruta solo será efectiva en producción después de merge y deployment. Después se debe retirar `CRON_SECRET` de Vercel si no tiene otros consumidores.

## EmailJS

- El módulo de envío es `server-only`; la clave privada solo se usa en servidor.
- Los envíos se bloquean fuera de Production.
- La rama añade dos IDs de plantilla: `EMAILJS_TEMPLATE_CONTACT` y `EMAILJS_TEMPLATE_NOTIFICATION`, con fallback temporal a `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`.
- Se han preparado dos diseños para respetar el límite de dos plantillas del plan Free.
- El panel EmailJS pidió autenticación; no se crearon las plantillas reales ni se realizó envío. Falta iniciar sesión el titular, crear las dos plantillas, introducir sus IDs en Vercel y probar con destinatario del titular.

## Stripe y webhooks

- Checkout, impuestos automáticos y precios adaptativos permanecen desactivados en Production.
- Handler: firma sobre cuerpo original, límite 1 MiB, aislamiento Live/Test, ledger de IDs, estado processing/processed/failed y respuesta 500 para permitir reintentos.
- Live: tres endpoints activos. Dos apuntan a `https://neotechzgz.vercel.app/api/stripe/webhook` con los mismos seis eventos; el tercero apunta a una Edge Function de un proyecto Supabase legado.
- Test: un endpoint habilitado a un deployment Preview y otro deshabilitado.
- La consulta de eventos recientes no devolvió eventos con los que probar entregas ni deduplicación.

**Pendiente:** correlacionar el secreto de firma activo con el endpoint autoritativo, revisar historial de entregas desde Stripe Dashboard y validar el endpoint legado antes de desactivarlo. No se modificó ningún endpoint Live ni se inició un pago.

## Backups

- R2 `neotechzgz-backups-eu`: `location=EEUR`, `jurisdiction=eu`, clase Standard, creado 29-11-2026; cero objetos.
- El bucket anterior `neotechzgz-db-backups` tiene jurisdicción `default` y no debe usarse para nuevas copias con requisito UE.
- Dropbox Restic: carpeta aproximada de 18 MB, sin enlaces compartidos detectados.
- PR #99 prepara un backup manual PostgreSQL 17 → Restic → R2, con verificación de proyecto y endpoint jurisdiccional. En la rama de PR #99 se corrigió el nombre de bucket al existente `neotechzgz-backups-eu`.
- No hay evidencia de una restauración completa reciente desde Dropbox ni desde R2.
- La poda 7 diarios/4 semanales del workflow es una propuesta, no una política legal aprobada.

## Credenciales y exposición

- El inventario Vercel incluye variables sensibles; sus valores no se han leído ni expuesto.
- `EMAILJS_PRIVATE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, claves Upstash y claves Supabase privilegiadas deben permanecer Sensitive y solo en los entornos consumidores.
- `CRON_SECRET` y nombres heredados de Redis/Supabase aparecen en el inventario histórico; eliminar únicamente después de verificar consumidores y desplegar el código que los deja sin uso.
- Hay un candidato histórico a PAT documentado. El titular informó que fue revocado, pero esta conexión no permite verificar el estado del token. PR #104, que añade escaneo de historial completo, sigue sin integrar y en borrador.
- No se reescribió el historial ni se revocó ninguna credencial desde esta intervención.

## DNS, dominio y seguridad perimetral

- Vercel muestra únicamente `neotechzgz.vercel.app`, verificado.
- La cuenta Cloudflare consultada no devuelve zonas DNS. Por tanto, no hay zona propia que auditar allí.
- HTTPS y certificado TLS del dominio Vercel responden correctamente en la comprobación anterior.
- La cuenta Cloudflare tiene enforcement de 2FA desactivado y un único miembro con rol de superadministrador; comprobar MFA del usuario y habilitar enforcement tras confirmar acceso de recuperación.
- CSP no está acreditada como aplicada en enforcement; preparar Report-Only y validar scripts antes de imponerla.

## Monitorización

La rama incorpora un workflow GitHub programado cada 15 minutos para comprobar:
- respuesta de `/api/health`;
- resolución DNS;
- validez TLS con margen de renovación.

El workflow no comprueba conectividad de Supabase, Stripe, EmailJS ni el consumo de Upstash. La alerta es el fallo del workflow y depende de las notificaciones de GitHub del titular. Vercel Observability Plus no está habilitado.

## Estado de cambios

| Elemento | Estado en esta rama |
|---|---|
| Ruta de purga automática | Eliminada en rama |
| Solicitud de supresión manual | Implementada en rama |
| RLS y grants | Verificados; no se modifican |
| Plantillas EmailJS | Código y documentación preparados; panel pendiente |
| Prueba real de correo | Bloqueada por falta de sesión EmailJS y dispositivo remoto offline |
| Stripe Live | Auditado; endpoints sin cambios |
| Backup R2 EU | Bucket existe, vacío; workflow PR #99 corregido, no ejecutado |
| Rotación PAT histórico | No verificable desde el conector |
| DNS | Dominio Vercel verificado; Cloudflare sin zonas |
| Monitorización básica | Workflow preparado en rama |
| Política RGPD de retención | Borrador pendiente de aprobación |

## Criterios de cierre

No fusionar hasta que CI y Preview pasen. No activar pagos Live, cron de borrado ni poda automática de backups hasta completar las pruebas y aprobaciones indicadas. Mantener el despliegue actual como rollback.


## Validación de Preview — 4 de diciembre de 2026

Commit probado: `2d6ccfb4e71ce4afdb3f19553b8be945f400914f`.

- GitHub Actions: `Security build gate` SUCCESS; `CodeQL` SUCCESS.
- Vercel Preview: deployment `dpl_BMbz6c4pSMQE9pxdXCt3aozjKgJK`, READY, región FRA1.
- `/api/health`: HTTP 200 y JSON `ok=true`.
- `/api/account` sin sesión: JSON `No autenticado`; no devuelve datos de usuario.
- `/api/cron/purge-accounts`: 404 en Preview.
- Home y página legal: renderizan. El banner de cookies muestra Google Analytics para analítica y Meta Pixel para marketing; PostHog se ha retirado del texto de producción por no tener variable Production.
- Producción `https://neotechzgz.vercel.app/api/health`: responde `ok=true`.
- Producción `/api/cron/purge-accounts`: todavía responde 401 Unauthorized, por lo que la ruta sigue desplegada en Production aunque no haya programación cron. La retirada solo llegará tras fusionar y desplegar PR #115.

La prueba de Preview no incluyó login real, creación de cuenta, modificación de perfil, inserción de ticket, envío EmailJS, ni pagos. No se enviaron correos ni se realizaron transacciones.
