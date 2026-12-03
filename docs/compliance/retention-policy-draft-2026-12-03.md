# Política de conservación y supresión — borrador para aprobación

**Fecha:** 3 de diciembre de 2026  
**Estado:** BORRADOR INTERNO. No aprobado jurídicamente. No activar borrado automático.

## Principios

- Aplicar limitación de finalidad, minimización, limitación del plazo de conservación, integridad y confidencialidad (RGPD, art. 5).
- Atender las solicitudes de supresión cuando concurra una causa del art. 17 RGPD, sin perjuicio de las excepciones legales.
- Separar la supresión de datos de la desactivación de cuenta, cancelación de suscripciones y conservación de documentos justificativos.
- Documentar base jurídica por finalidad; no utilizar el consentimiento como base genérica.
- Registrar cada decisión de conservar, bloquear, anonimizar o suprimir, con responsable y evidencia.
- Aplicar la decisión también a proveedores y copias, dentro de sus capacidades y plazos técnicos.

## Matriz pendiente de aprobación

| Categoría | Finalidad | Base jurídica candidata (a validar) | Plazo | Acción al vencer |
|---|---|---|---|---|
| Consultas de contacto sin contratación | Responder y seguimiento precontractual | Medidas precontractuales solicitadas; interés legítimo solo si se justifica | Definir plazo operativo tras cierre de consulta | Supresión o anonimización |
| Presupuestos aceptados y contratos | Gestión del servicio y prueba contractual | Contrato y obligación legal | Según documento, normativa mercantil/fiscal y reclamaciones | Conservar solo justificantes necesarios; separar datos operativos |
| Presupuestos no aceptados | Gestión de solicitud y defensa de reclamaciones | Medidas precontractuales / interés legítimo ponderado | Definir; no asumir 60 días | Supresión o anonimización |
| Facturas y contabilidad | Cumplimiento mercantil y tributario | Obligación legal | Evaluar art. 30 Código de Comercio (seis años, cuando aplique) y LGT arts. 66 y siguientes (prescripción general de cuatro años, con interrupciones y excepciones) | Bloqueo/archivo restringido y supresión al finalizar todos los plazos aplicables |
| Datos de pago y suscripción | Ejecutar y acreditar pagos, renovaciones y cancelaciones | Contrato y obligación legal | Según contrato, facturación, reclamaciones y plazos aplicables | Eliminar identificadores no necesarios; conservar justificantes obligatorios |
| Perfil y cuenta Auth | Prestar acceso y administrar cuenta | Contrato | Mientras exista cuenta; al solicitar supresión, revisión manual | Suprimir o anonimizar tras comprobar obligaciones y excepciones |
| Tickets de soporte | Resolver incidencias y acreditar atención | Contrato / interés legítimo ponderado | Definir según cierre y reclamaciones | Supresión o anonimización del contenido no necesario |
| Logs de seguridad | Detección de abuso, fraude e incidentes | Interés legítimo ponderado y/o obligación legal | Definir con proveedor, granularidad y acceso | Expiración, minimización y agregación |
| Cookies y analítica | Medición/marketing opcional | Consentimiento cuando sea exigible | Consentimiento actual: 180 días; revisar cookies de terceros y sus propios vencimientos | Retirar etiquetas y borrar cookies no necesarias |
| Backups | Recuperación ante desastre | Interés legítimo/obligación contractual, sujeto a evaluación | Propuesta técnica 7 diarios + 4 semanales; NO aprobada | Prune solo tras aprobación, prueba de restauración y análisis de datos en backups |

## Procedimiento de solicitud de supresión

1. Verificar identidad y alcance de la solicitud.
2. Registrar fecha, categorías afectadas y respuesta dentro del plazo legal.
3. Desactivar el acceso cuando proceda; no confundirlo con la supresión.
4. Comprobar suscripciones y pagos. La cancelación no debe declararse hasta recibir confirmación del proveedor.
5. Identificar contratos, facturas, reclamaciones, litigios y obligaciones de conservación.
6. Suprimir los datos que ya no tengan base de conservación; bloquear o restringir los que deban conservarse.
7. Propagar la instrucción a encargados y proveedores cuando corresponda.
8. Documentar el resultado y comunicarlo al interesado.
9. Registrar el tratamiento de backups: los datos pueden permanecer cifrados hasta la rotación aprobada del ciclo de copias; no reintroducirlos al restaurar sin aplicar las supresiones pendientes.

## Automatización

La ruta `app/api/cron/purge-accounts` se retira en la rama de remediación. No se programa una tarea de borrado hasta que:
- el titular apruebe esta política;
- un asesor revise los plazos mercantiles y fiscales por tipo documental;
- exista un inventario de datos y excepciones;
- haya backup y restauración probados;
- exista modo dry-run, registro auditable, exclusión de cuentas administrativas, lote limitado y rollback;
- se haya probado primero en Preview con datos sintéticos.

## Aprobaciones necesarias

- Titular del tratamiento: aprobación de finalidades, plazos y responsables.
- Asesoría fiscal/mercantil: conservación de facturas, libros y justificantes.
- Asesoría jurídica/privacidad: bases jurídicas, derechos, bloqueos y transferencias.
- Responsable técnico: pruebas, backups, logs, acceso y ejecución.

## Fuentes normativas

- RGPD (UE) 2016/679, arts. 5, 6, 12, 17, 18, 19, 28 y 30.
- Código de Comercio, art. 30.
- Ley 58/2003, General Tributaria, arts. 66 y siguientes.

Este borrador no sustituye la revisión jurídica ni fija un plazo universal de conservación.
