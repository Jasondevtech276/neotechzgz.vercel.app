# Política de privacidad — referencia interna

> **Estado: plantilla histórica retirada. No publicar ni copiar este documento.**
>
> La página pública de referencia es `app/legal/page.tsx`. Cualquier modificación debe revisarse allí y sincronizarse con el inventario real de proveedores, tratamientos, transferencias y plazos.

## Motivo de retirada

La versión anterior contenía afirmaciones que no estaban verificadas o que ya no reflejaban la arquitectura:
- afirmaba que no había transferencias internacionales;
- identificaba una dirección de privacidad no verificada;
- asignaba plazos uniformes de conservación sin análisis por categoría;
- mezclaba referencias al RGPD y a la LGPD;
- duplicaba apartados y describía proveedores que no corresponden al flujo actual.

## Reglas para futuras revisiones

1. No afirmar residencia exclusiva en la UE por el mero hecho de que una región se denomine europea. El proyecto canónico de Supabase está en Londres (Reino Unido); el bucket de backup R2 tiene jurisdicción `eu`.
2. Identificar a cada proveedor, su rol, entidad contractual, subencargados, región, DPA y mecanismo de transferencia antes de publicar afirmaciones.
3. Separar bases jurídicas por finalidad. El consentimiento no es la base general para ejecutar un contrato ni para cumplir obligaciones legales.
4. No fijar un plazo único para todos los datos. Documentar la finalidad, evento inicial, plazo, excepción legal y método de supresión por categoría.
5. No anunciar borrado automático: la ruta de purga se retira y las solicitudes quedan pendientes de revisión manual.
6. No afirmar que una suscripción se ha cancelado o que una cuenta se ha suprimido hasta verificar la operación.
7. No almacenar credenciales, tokens ni datos de pago completos en el texto de la política.

## Fuentes normativas de referencia

- RGPD, Reglamento (UE) 2016/679: artículos 5, 6, 12, 17, 28, 30 y capítulo V.
- Código de Comercio: artículo 30, cuando resulte aplicable.
- Ley 58/2003, General Tributaria: artículos 66 y siguientes, atendiendo a interrupciones y supuestos especiales.
- LSSI-CE y guía vigente de cookies de la AEPD.

La versión final requiere revisión jurídica y fiscal del titular antes de activar la contratación.
