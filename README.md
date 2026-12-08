# Triángulo Digital – Academia

Web de la academia Triángulo Digital de Segues Digital, diseñada en Google Stitch y exportada como HTML estático.

- Producción: https://academia.seguesdigital.com
- Hosting: Netlify (despliegue automático desde la rama main)

## Páginas

| Ruta | Escritorio | Móvil |
|---|---|---|
| Inicio | index.html | m/index.html |
| Detalle de formación y checkout | formacion.html | m/formacion.html |
| Confirmación de compra | confirmacion.html | m/confirmacion.html |
| Solicitud de descuento para estudiantes (60 %) | solicitud-estudiantes.html | m/solicitud-estudiantes.html |
| Solicitud enviada / error | solicitud-enviada.html | (adaptable) |

Cada página redirige automáticamente a su versión móvil (menos de 768 px) o de escritorio. Añade ?desktop o ?mobile a la URL para forzar una versión.

El formulario de estudiantes envía a https://seguesdigital.com/api/solicitud-estudiantes (POST multipart) y vuelve a solicitud-enviada.html.

## Área de administración

- `/admin/login/` y `/admin/` (noindex): login y panel de solicitudes de descuento para estudiantes (diseño de Stitch, adaptable a móvil).
- Inicia sesión con las cuentas de staff de la academia de seguesdigital.com (mismo proyecto Supabase, clave publicable en `admin/admin.js`).
- Los datos y las acciones (aprobar con enlace de Stripe de un solo uso por alumno, rechazar) van a `https://seguesdigital.com/api/admin/solicitudes-estudiantes`, que comprueba el rol de staff. CORS solo para academia.seguesdigital.com y main--academia-triangulo-digital.netlify.app.
