# Mapa de flujos de datos — NeoTech ZGZ

**Corte técnico:** 3 de diciembre de 2026  
**Naturaleza:** inventario técnico basado en el código de `main`, consultas de solo lectura a proveedores y estado de recursos. No es un registro de actividades de tratamiento aprobado ni un dictamen jurídico.

## Arquitectura verificada

| Sistema | Función | Ubicación / estado | Datos y límites |
|---|---|---|---|
| GitHub | Código, PR y CI | Repositorio público `Jasondevtech276/neotechzgz.vercel.app` | El repositorio no debe contener secretos. PR #104 mantiene pendiente el escaneo de historial completo. |
| Vercel | Next.js, API y despliegues | Proyecto `neotechzgz`; función observada en FRA1; único dominio conectado `neotechzgz.vercel.app` | Variables sensibles no se leen desde la API. Preview y Production deben permanecer separados. |
| Supabase | Auth y PostgreSQL | Proyecto canónico `qkzmpxyefuqdhyxwfjcw`, región `eu-west-2` (Londres, Reino Unido), PostgreSQL 17 | Perfiles, presupuestos, tickets y ledger de pagos. RLS y grants se aplican conjuntamente. |
| Stripe | Checkout, suscripciones y webhooks | Cuenta conectada; Checkout desactivado en Production | No se han recuperado eventos recientes para probar entregas. Tres endpoints Live están activos; dos apuntan al mismo handler y uno a un proyecto Supabase legado. |
| EmailJS | Correo transaccional | Envío server-only, habilitado solo en Vercel Production | La clave privada permanece en servidor. El código utiliza un servicio y una plantilla universal como fallback; la rama de remediación añade dos IDs de plantilla específicos. |
| Upstash Redis | Rate limiting | Base `neotechzgz-ratelimit`, Frankfurt, TLS, plan Free | Contadores de limitación. No se ha configurado una alerta externa de consumo. |
| Cloudflare R2 | Copia externa cifrada prevista | Bucket `neotechzgz-backups-eu`, ubicación `EEUR`, jurisdicción `eu` | Bucket vacío; todavía no constituye una copia de seguridad operativa. |
| Dropbox + Restic | Repositorio cifrado existente | `NEOTECHZGZ-RECOVERY/restic-termux` | Carpeta de unos 18 MB, sin enlaces compartidos detectados. No se ha demostrado una restauración integral reciente. |

## Flujos

### Cuentas y perfiles
1. El usuario interactúa con Next.js en Vercel.
2. Supabase Auth autentica la sesión.
3. Las consultas de cliente usan el rol `authenticated` y las políticas RLS.
4. Los cambios privilegiados se realizan en servidor con el cliente administrativo, que omite RLS. Esa clave nunca debe llegar al navegador.

### Presupuestos
1. El endpoint valida entrada y sesión.
2. El servidor obtiene el precio vigente de Stripe en el modo correspondiente.
3. El servidor inserta el presupuesto en `public.quotes`.
4. EmailJS envía la confirmación al correo de la cuenta.
5. Los cambios administrativos de estado escriben historial y envían notificación.

### Soporte
1. El usuario autenticado crea y consulta sus tickets.
2. La tabla `support_tickets` limita la inserción a `user_id`, `subject` y `message`; RLS limita la fila al propietario.
3. EmailJS envía la confirmación al usuario.

### Pagos
1. Checkout está cerrado mediante `CHECKOUT_ENABLED=false`; los flags de impuestos automáticos y precios adaptativos también están desactivados.
2. El handler de Stripe verifica la firma sobre el cuerpo original, limita el tamaño del payload, comprueba el modo Live/Test y registra el ID del evento para idempotencia.
3. La escritura usa tablas internas no accesibles a `anon` ni `authenticated`.
4. Los endpoints duplicados y el endpoint legado deben consolidarse tras verificar sus destinos y secretos. No desactivar ninguno sin prueba de transición.

### Correo
- `lib/emailjs.ts` importa `server-only`.
- `EMAILJS_PRIVATE_KEY` no debe tener prefijo `NEXT_PUBLIC_`.
- El envío se bloquea fuera de Production.
- La rama de remediación permite dos plantillas: contacto y notificación transaccional. Los IDs se deben introducir en Vercel después de crearlas en el panel.

### Copias
- Dropbox contiene un repositorio Restic cifrado.
- El bucket R2 europeo existe, pero no contiene objetos.
- El workflow de backup de PR #99 es manual y requiere secretos de GitHub Actions; se corrigió en su rama el nombre del bucket para usar `neotechzgz-backups-eu`.
- No ejecutar la política de poda de snapshots hasta aprobar la retención de datos en backups y demostrar restauración.

## Privacidad y analítica

- La página legal contiene el aviso de cookies y los botones de rechazo/aceptación.
- El código contempla Google Analytics y Meta Pixel tras consentimiento; la carga real debe comprobarse en navegador antes y después de aceptar/rechazar.
- La variable de PostHog se observó en Preview, no hay evidencia suficiente de que esté configurada en Production.
- El aviso legal no sustituye al registro de actividades, los contratos de encargado, la revisión de subencargados ni la política de retención.

## Retención y supresión

- La ruta de purga automática de cuentas se elimina en la rama `security/remediation-2026-12-03`.
- La solicitud de supresión queda pendiente de revisión manual; desactivar una cuenta no equivale a borrar sus datos.
- La cancelación de suscripciones se comprueba por separado.
- No se ejecutará una purga automática hasta aprobar una política por categoría, base jurídica, plazo, excepciones y método de borrado también en backups.

## Elementos no acreditados como activos

La documentación histórica menciona Resend, Sentry, Cloudflare Workers, Linear y Airtable. No se han encontrado pruebas suficientes de que formen parte de los flujos actuales de producción. No deben figurar como proveedores activos sin una comprobación adicional.

## Pendientes de evidencia

1. Restauración completa de un backup en un entorno aislado.
2. Pruebas RLS de lectura/escritura por cada rol y cada tabla, además de la inspección de catálogo.
3. Asignación y prueba de una cuenta administradora; actualmente hay 3 perfiles y 0 perfiles con `is_admin=true`.
4. Entregas Stripe de prueba, deduplicación, reintentos y conciliación con la base canónica.
5. Creación real de las dos plantillas EmailJS y prueba de envío dirigida al titular.
6. Revisión de contratos/DPA, subencargados, transferencias y plazos de conservación por categoría.
7. Configuración de alertas externas para Supabase, Stripe, EmailJS y consumo de Upstash.
