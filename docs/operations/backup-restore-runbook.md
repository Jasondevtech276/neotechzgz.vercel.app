## Objetivo
Preparar un backup lógico completo del PostgreSQL canónico y cifrarlo en un bucket Cloudflare R2 con jurisdicción EU. La ejecución sigue siendo manual y no afecta a producción.

## Seguridad
- Solo acepta el project ref canónico `qkzmpxyefuqdhyxwfjcw`.
- Exige PostgreSQL 17 y conexión TLS (`PGSSLMODE=require`).
- Dump en formato custom, permisos locales `umask 077`, sin propietarios ni ACL.
- Cifrado del repositorio con Restic antes de subir a R2.
- Bucket dedicado `neotechzgz-backups-eu`, endpoint EU y región S3 `auto`.
- Retención 7 diarios / 4 semanales, limitada al tag del proyecto.

## Validación de recuperación añadida
Después de crear y comprobar el snapshot:
1. Restic restaura el snapshot cifrado a un directorio temporal del runner.
2. SHA-256 del dump restaurado debe coincidir con el dump fuente.
3. Un contenedor PostgreSQL 17 aislado restaura el dump con `pg_restore --exit-on-error --single-transaction`.
4. Se valida que el destino tenga tablas públicas y tamaño de base no nulo.
5. El contenedor y los ficheros restaurados en claro se eliminan mediante `trap`.

La validación se realiza dentro de una VM efímera de GitHub Actions (Ubuntu 24.04) con Docker/PostgreSQL 17. No restaura ni modifica el proyecto Supabase de producción.

## Prerrequisitos aún pendientes
- Crear manualmente el bucket R2 con jurisdicción **EU**; no basta con la región física WEUR.
- Configurar GitHub Actions variables: `SUPABASE_DB_HOST`, `SUPABASE_DB_USER`, `S3_ENDPOINT`, `S3_REGION=auto`, `S3_BUCKET=neotechzgz-backups-eu`.
- Configurar GitHub Actions secrets: `SUPABASE_DB_PASSWORD`, `RESTIC_PASSWORD`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
- Ejecutar workflow manual solo después de comprobar el endpoint y los secretos en los ajustes de GitHub.

No incluir ni publicar valores de credenciales en commits, logs o chat.

## Limitaciones del alcance
Este es un backup lógico de la base PostgreSQL. No sustituye una copia de objetos de Supabase Storage, secretos/configuración de Edge Functions, variables de proveedores ni configuración del proyecto Supabase. Los objetos y configuración de servicios requieren un plan de recuperación independiente.

## Estado
No ejecutado contra producción. No se crea bucket ni se almacenan secretos con esta PR. La PR se debe mantener sin fusionar hasta comprobar los prerrequisitos, ejecutar el workflow y aprobar el registro de recuperación.