# EmailJS — plantillas y despliegue

**Estado:** configuración de código preparada en `security/remediation-2026-12-03`; el panel EmailJS no se ha modificado porque la sesión disponible muestra la pantalla de inicio de sesión. No se ha enviado un correo de prueba.

## Límite del plan

El plan gratuito de EmailJS permite hasta dos plantillas y 200 solicitudes mensuales según su página de precios. Por eso se definen exactamente dos plantillas:

1. `contact`: notificación entrante al buzón de NeoTech ZGZ.
2. `notification`: confirmaciones de presupuesto, ticket y cambios de estado.

No contratar un plan superior para este diseño.

## Configuración en el panel

1. Abrir EmailJS → Email Templates.
2. Crear una plantilla con ID `neotech_contact`.
3. Crear otra con ID `neotech_notification`.
4. En ambas:
   - **To Email:** `{{to_email}}`
   - **To Name:** `{{to_name}}`
   - **Reply-To:** `{{reply_to}}`
   - **From Name:** valor fijo `NeoTech ZGZ` (no permitir que el visitante controle el remitente).
   - **From Email:** dirección predeterminada del servicio conectado; no introducir una dirección no verificada.
   - **CC/BCC:** vacíos.
   - No activar Save Contacts para minimizar la persistencia de datos.
   - No utilizar variables con triple llave `{{{...}}}`; las variables de mensaje deben permanecer escapadas.

## Plantilla 1 — Contacto

**ID sugerido:** `neotech_contact`

**Subject:**
```
Nuevo contacto NeoTech ZGZ
```

**Contenido HTML:**
```html
<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#172033">
  <h2>Nuevo mensaje de contacto</h2>
  <p><strong>Nombre:</strong> {{sender_name}}</p>
  <p><strong>Correo de respuesta:</strong> {{reply_to}}</p>
  <hr>
  <p style="white-space:pre-line">{{message}}</p>
  <p style="color:#64748b;font-size:12px">Mensaje recibido desde el formulario de NeoTech ZGZ.</p>
</div>
```

El código fija el destinatario en el buzón de NeoTech ZGZ. El campo Reply-To permite responder al remitente sin falsificar el From.

## Plantilla 2 — Notificación transaccional

**ID sugerido:** `neotech_notification`

**Subject:**
```
{{subject}}
```

**Contenido HTML:**
```html
<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#172033">
  <h2>Notificación de NeoTech ZGZ</h2>
  <p>Hola {{to_name}},</p>
  <p>{{message}}</p>
  {{#client_code}}
  <p><strong>Referencia:</strong> {{client_code}}</p>
  {{/client_code}}
  {{#service}}
  <p><strong>Servicio:</strong> {{service}}</p>
  {{/service}}
  {{#status}}
  <p><strong>Estado:</strong> {{status}}</p>
  {{/status}}
  {{#tracking_url}}
  <p><a href="{{tracking_url}}">Consultar mi solicitud</a></p>
  {{/tracking_url}}
  <p>NeoTech ZGZ · Zaragoza</p>
</div>
```

EmailJS admite variables dinámicas y secciones condicionales. Los campos ausentes se sustituyen por vacío; la sección condicional evita mostrar etiquetas sin contenido.

## Variables de Vercel

Después de guardar las plantillas, copiar únicamente sus IDs (no son secretos) a Production:

| Variable | Valor |
|---|---|
| `EMAILJS_TEMPLATE_CONTACT` | ID real de la plantilla de contacto |
| `EMAILJS_TEMPLATE_NOTIFICATION` | ID real de la plantilla transaccional |

El código mantiene `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` como fallback temporal. Cuando las dos plantillas estén verificadas, retirar ese fallback en una PR posterior.

Mantener:
- `EMAILJS_PRIVATE_KEY`: Production, tipo Sensitive, solo servidor.
- `NEXT_PUBLIC_EMAILJS_SERVICE_ID` y `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`: identificadores públicos, nunca una clave privada.

## Pruebas de aceptación

1. Usar “Test It” del panel con destinatario del titular y datos sintéticos.
2. Enviar una prueba desde el endpoint de contacto a la dirección corporativa del titular.
3. Verificar recepción, remitente, Reply-To, asunto, HTML y ausencia de variables sin resolver.
4. Verificar que la confirmación de presupuesto, ticket y estado usa la plantilla 2.
5. Verificar que Preview y Development no envían correo.
6. Revisar historial de EmailJS sin exportar ni guardar datos personales innecesarios.

**Bloqueo actual:** falta acceso autenticado al panel EmailJS para crear las plantillas y obtener sus IDs. No se debe pedir ni pegar una contraseña en el chat. El titular debe iniciar sesión en el panel desde su navegador y después se puede completar la configuración.
