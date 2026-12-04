# Backup y recuperación de NeoTech ZGZ

## Alcance actual de esta PR

Se prepara un **backup lógico de PostgreSQL** del proyecto canónico `qkzmpxyefuqdhyxwfjcw`, con cifrado Restic y destino Cloudflare R2 de jurisdicción EU. La ejecución es manual; no debe fusionarse ni ejecutarse hasta tener bucket, credenciales y endpoint correctos.

El dump se genera con la CLI oficial Supabase v2, no con `pg_dump` bruto:
- `roles.sql`: roles exportables.
- `schema.sql`: esquema portable.
- `data.sql`: datos con `COPY`.
- `manifest.json`: proyecto, versión PostgreSQL, bytes y SHA-256 por fichero.

La CLI añade filtros Supabase y excluye esquemas gestionados por la plataforma (entre ellos `auth`, `storage` y los de extensiones) en su referencia de `db dump`. Por ello este artefacto **no debe considerarse un backup integral de Auth, Storage ni de la configuración de servicios**. La guía de restauración de Supabase también describe `auth.users` como parte del dump; la documentación actual presenta esta discrepancia. Hasta verificar un dump real, este runbook adopta el criterio conservador: los esquemas gestionados quedan fuera de la garantía.

## Controles de seguridad

- Source URL guardada únicamente como GitHub Actions secret `SUPABASE_DB_URL`; no se imprime.
- Validación del pooler, project ref canónico y `sslmode=require`.
- PostgreSQL major version 17 requerido.
- `umask 077`, ficheros temporales modo 0600.
- Restic cifra el repositorio antes de transmitir los objetos.
- Bucket dedicado `neotechzgz-backups-eu` con jurisdicción **EU**; endpoint `.eu.r2.cloudflarestorage.com`; región S3 `auto`.
- Si el repositorio Restic existente no se puede abrir y el bucket no está vacío, el workflow aborta; no reinicializa ni sobrescribe.
- Retención: 7 diarios y 4 semanales, aplicada únicamente al tag `project-qkzmpxyefuqdhyxwfjcw`.
- No registrar variables, conexión PostgreSQL, secretos Restic ni claves R2 en logs.

## Restauración aislada prevista

La restauración se realiza en el runner efímero GitHub Actions (Ubuntu 24.04), no en producción ni en Termux:
1. Restic restaura el snapshot más reciente del tag del proyecto.
2. El SHA-256 de cada fichero recuperado debe coincidir con el manifiesto/dump fuente.
3. `supabase init` y `supabase start` levantan un stack Supabase local con PostgreSQL 17.
4. Se importan roles, esquema y datos con `psql`, transacción única, `ON_ERROR_STOP` y triggers temporalmente desactivados durante la carga de datos.
5. Se valida número de tablas públicas, políticas RLS, lectura de perfiles y tamaño de base.
6. `supabase stop` y el `trap` eliminan contenedores/archivos descifrados al acabar.

Esta restauración todavía no se ha ejecutado. El workflow solo está preparado. Una ejecución correcta deberá confirmar el conjunto de pruebas real, incluyendo extensiones, funciones, triggers y políticas; las comprobaciones del workflow no equivalen a validar todos los flujos funcionales de la aplicación.

## Prerrequisitos de infraestructura

### Cloudflare R2
- Crear `neotechzgz-backups-eu` con jurisdiction **EU**.
- No reutilizar el bucket actual `neotechzgz-db-backups`: su jurisdiction observada es `default`, aunque la ubicación sea WEUR.
- Crear claves S3 limitadas al bucket y a operaciones de lectura/escritura/listado requeridas por Restic.
- Verificar endpoint regional EU y permisos de bucket antes de usarlo.

### GitHub Actions

Variables:
- `S3_ENDPOINT`
- `S3_REGION=auto`
- `S3_BUCKET=neotechzgz-backups-eu`

Secrets:
- `SUPABASE_DB_URL`: connection string del Session Pooler para la base canónica; codificar caracteres reservados de contraseña como URL encoding; añadir `sslmode=require`.
- `RESTIC_PASSWORD`: contraseña aleatoria fuerte guardada también en un gestor de secretos offline.
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`

No se deben proporcionar secretos por chat. Introducirlos en GitHub Settings → Secrets and variables → Actions.

## Qué queda fuera

- Esquemas internos gestionados de Supabase, especialmente Auth y Storage hasta resolver la discrepancia documental con una prueba de dump real.
- Objetos binarios de Supabase Storage; requieren una exportación S3/rclone independiente, además de su metadata.
- Variables y secretos de Edge Functions, configuración Auth/OAuth/MFA/SMTP, API keys, JWT signing keys y settings del proyecto.
- Configuración de Vercel, Stripe, DNS, EmailJS y claves de proveedores.
- Backups físicos gestionados/PITR de Supabase, cuyo estado y ventana de retención deben verificarse en Dashboard.

Para una recuperación integral se necesita un plan separado que combine backup lógico, backup nativo/PITR de Supabase, exportación de Storage y copia de configuración/secretos con almacenamiento seguro independiente.

## Estado

- Tamaño medido de la base canónica: aproximadamente 12 MB (consulta `pg_database_size`).
- PostgreSQL origen: major 17.
- Bucket R2 EU: todavía no existe.
- Credenciales de conexión y R2 en GitHub Actions: todavía no configuradas.
- Backup cifrado a R2: **no ejecutado**.
- Restauración aislada: **no ejecutada**.
- PR #99 permanece abierta; mantenerla sin fusionar hasta completar todos los prerrequisitos, ejecución y revisión de evidencia.
