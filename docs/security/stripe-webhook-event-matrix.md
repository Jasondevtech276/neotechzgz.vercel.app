# Matriz de eventos Stripe — NeoTech ZGZ

## Arquitectura

Un único receptor de producción: Stripe Live → `https://neotechzgz.vercel.app/api/stripe/webhook` → Supabase canónico `qkzmpxyefuqdhyxwfjcw`.

No se debe mantener un receptor adicional en la Edge Function del proyecto Supabase legado. La persistencia en Supabase la realiza el receptor de Vercel mediante el cliente administrativo y el ledger `stripe_webhook_events`.

## Eventos mínimos implementados

| Evento | Finalidad |
|---|---|
| `checkout.session.completed` | Registrar una compra completada o pendiente |
| `checkout.session.async_payment_succeeded` | Confirmar pago asíncrono |
| `checkout.session.async_payment_failed` | Registrar fallo de pago asíncrono |
| `customer.subscription.created` | Sincronizar estado inicial de suscripción |
| `customer.subscription.updated` | Sincronizar cambios y renovación |
| `customer.subscription.deleted` | Sincronizar cancelación |
| `customer.subscription.paused` | Sincronizar pausa |
| `customer.subscription.resumed` | Sincronizar reanudación |
| `invoice.paid` | Persistir factura y estado pagado |
| `invoice.payment_failed` | Persistir factura y estado fallido |

El handler verifica firma, modo Live/Test, tamaño del cuerpo, precio y línea de pedido. Persiste eventos idempotentemente y vuelve a consultar el estado actual en Stripe para reducir errores por eventos fuera de orden.

## Versionado y despliegue

El endpoint Live mantiene temporalmente la versión de eventos `2025-05-28.basil`. No actualizarla a una versión más reciente hasta ejecutar pruebas de contrato y validar el objeto `Invoice`, `Subscription` y `Checkout Session` contra la versión de SDK instalada. Una actualización de versión del webhook puede cambiar la forma del payload.

## Estado de cuenta y limitaciones detectadas

- Solo un endpoint Live está habilitado.
- Los dos receptores antiguos están deshabilitados y no reciben eventos.
- El conector Stripe disponible no expone la operación DELETE para eliminar registros de endpoints; la eliminación permanente requiere Stripe Dashboard o una integración con esa operación.
- No hay productos ni precios en Live ni Test Mode en la cuenta consultada.
- Las tres variables de activación de Checkout en Production están deshabilitadas.
- Por tanto, tener un webhook activo no significa que la compra de servicios esté habilitada.

## Criterios antes de activar pagos

1. Crear y aprobar catálogo real de productos y precios en EUR.
2. Validar impuestos y configuración fiscal en Stripe Tax antes de activar `automatic_tax`.
3. Ejecutar Checkout Test Mode de pago único y suscripción.
4. Verificar los diez eventos, reintentos, duplicados, idempotencia y persistencia en Supabase Preview.
5. Validar secretos de firma separados para Preview y Production sin compartirlos.
6. Mantener el endpoint Live existente durante la transición; no deshabilitarlo hasta que el receptor nuevo esté validado y operativo.
