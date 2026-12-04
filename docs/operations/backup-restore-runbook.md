# Backup y recuperación de NeoTech ZGZ

## Alcance de PR #99

Se prepara un **backup lógico PostgreSQL** del proyecto canónico `qkzmpxyefuqdhyxwfjcw`, cifrado con Restic y dirigido a un bucket Cloudflare R2 con jurisdicción EU. La ejecución es manual.

El workflow usa la CLI oficial Supabase v2, fijada mediante action SHA, para generar:
- `roles.sql`: roles exportables.
- `schema.sql`: esquema exportable.
- `data.sql`: datos usando COPY.
- `manifest.json`: proyecto, versión PostgreSQL, tamaño fuente, SHA-256 y bytes por fichero.

La CLI de Supabase excluye schemas gestionados (incluidos `auth`, `storage` y schemas de extensiones) en su referencia de `db dump`. Una guía de restauración separada dice que `auth.users` puede estar incluido; ante esa discrepancia, **no se garantiza Auth ni Storage** hasta verificar la salida real con una prueba de dump. Este backup no es una copia integral del control plane de Supabase.

## Cifrado y transporte

- `SUPABASE_DB_URL` es un GitHub Actions secret; no se imprime en logs.
- URL validada para Session Pooler, project ref canónico y `sslmode=require`.
- PostgreSQL major 17 requerido; si no coincide, se aborta.
- Dump generado por `supabase db dump` en la CLI v2.
- `umask 077`, ficheros temporales modo 0600.
- Restic cifra el repositorio antes de transferir datos.
- Endpoint R2 EU y región S3 `auto`.
- Si Restic no puede abrir un repositorio existente y el bucket no está vacío, aborta sin inicializar ni sobrescribir.
- Retención 7 diarios/4 semanales restringida al tag canónico.
- No se guardan secretos ni SQL en logs o Git.

## Restauración aislada prevista

La restauración se realiza dentro de una VM efímera GitHub Actions Ubuntu 24.04, no en producción ni en Termux:
1. Restic restaura el snapshot más reciente del tag del proyecto.
2. Se comparan SHA-256 de los cuatro ficheros restaurados con los originales.
3. `supabase init` y `supabase start` levantan una pila local Supabase con Postgres 17.
4. Se importan roles, esquema y datos por `psql`, con `ON_ERROR_STOP`, transacción única y triggers desactivados durante la carga de datos.
5. Se validan tablas públicas, políticas RLS, tabla `profiles` y tamaño no nulo.
6. `supabase stop --no-backup` y un `trap` eliminan contenedores y ficheros SQL descifrados.

El paso solo se considera restauración válida cuando el workflow se ejecute y finalice satisfactoriamente. El test automatizado de la PR solo comprueba que la configuración conserva las barreras; no demuestra que la base se haya exportado ni restaurado.

## Prerrequisitos

### Cloudflare R2
- Crear el bucket `neotechzgz-backups-eu` con jurisdicción **EU**.
- El bucket actual `neotechzgz-db-backups` tiene jurisdicción `default`, aunque la ubicación observada sea WEUR; no es equivalente.
- Crear claves S3 limitadas al bucket y a permisos mínimos de lectura/listado/escritura.
- La conexión Cloudflare disponible no permite enviar el header de jurisdicción requerido por la API; crear el bucket desde el Dashboard.

### GitHub Actions
Variables:
- `S3_ENDPOINT`
- `S3_REGION=auto`
- `S3_BUCKET=neotechzgz-backups-eu`

Secrets:
- `SUPABASE_DB_URL`: connection string del Session Pooler para el proyecto canónico; codificar caracteres reservados de contraseña como URL encoding y añadir `sslmode=require`.
- `RESTIC_PASSWORD`: contraseña aleatoria fuerte guardada también en gestor de secretos offline.
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`

Introducirlos directamente en GitHub Settings → Secrets and variables → Actions. Nunca enviarlos por chat.

## Qué queda fuera

- Schemas gestionados por Supabase, especialmente Auth y Storage hasta resolver discrepancia documental con una prueba real.
- Objetos binarios de Storage (requieren exportación S3/rclone independiente).
- Variables y secretos de Edge Functions, configuración Auth/OAuth/MFA/SMTP, API keys, JWT signing keys y settings del proyecto.
- Configuración de Vercel, Stripe, DNS, correo y credenciales de proveedores.
- Backups físicos/PITR gestionados por Supabase, cuyo estado y retención deben verificarse en Dashboard.

La recuperación integral requiere combinar este dump lógico con evidencia de backup nativo/PITR de Supabase, exportación de Storage y copia independiente de configuración y secretos.

## Estado actual

- Tamaño medido de la base canónica: 12,285,619 bytes (consulta `pg_database_size`).
- PostgreSQL origen: major 17.
- Bucket R2 con jurisdicción EU: no existe aún.
- Credenciales de base y R2 en GitHub Actions: no configuradas.
- Backup cifrado a R2: **no ejecutado**.
- Restauración aislada: **no ejecutada**.
- PR #99 abierta; no fusionar hasta tener bucket, credenciales, ejecución satisfactoria y revisión de artefacto/evidencia.
