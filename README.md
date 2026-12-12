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

## Estilos y publicación

- El CSS de Tailwind se compila al publicar (`npm run build`, ver `build/`): una hoja por grupo de páginas en `/assets/css/`. Ya no se usa `cdn.tailwindcss.com` en el navegador.
- Cada `build/tw-*.config.cjs` lleva la configuración de diseño de Stitch y la lista de páginas que la usan. Si añades una página nueva, inclúyela en el `content` del grupo que corresponda.
- Netlify ejecuta el build y publica la carpeta `dist/`.


## SEO, buscadores e indexación con IA

- `robots.txt` permite rastrear el contenido público y excluye el área `/admin/`.
- `sitemap.xml` enumera las páginas públicas canónicas; no incluye confirmaciones ni paneles privados.
- `llms.txt` y `llms-full.txt` describen la academia y sus recursos públicos para sistemas que consumen estos índices.
- La clave pública de IndexNow está en `/indexnow-key.txt`. El build la copia a `dist/`.
- Después de publicar cambios en Netlify, ejecutar `npm run indexnow:submit` desde el repositorio para notificar a Bing y otros buscadores participantes. El script lee el sitemap publicado y envía solo sus URL.

IndexNow acelera la notificación de cambios; no garantiza rastreo, indexación ni posiciones. La propiedad del sitio debe verificarse por separado en Bing Webmaster Tools.
