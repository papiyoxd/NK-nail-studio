# NK Nail Studio — Demo de reservas

Proyecto independiente de demostración conectado al proyecto Supabase `nk-nail-studio`.
No depende del proyecto de la invitación de Antonella.

## Incluye
- Página pública con catálogo, precios y formulario de solicitud.
- Agenda de prueba para el 2 de diciembre de 2026.
- Horarios de demostración ocupados: 10:00 y 14:00.
- Solicitudes guardadas en Supabase.
- Panel privado con inicio de sesión, lista de reservas, cambio de estado y enlace a WhatsApp.
- Políticas RLS: el público puede insertar solicitudes, pero no leer datos personales. Solo usuarios autorizados pueden ver/gestionar reservas.

## Servicios y precios de prueba
- Uñas acrílicas: Bs 80
- Uñas de pies: Bs 100
- Manicura en gel: Bs 70
- Diseño personalizado: Bs 20

Son valores de demostración, editables en la tabla `services`.

## Archivos
- `index.html`: estructura de la página.
- `styles.css`: diseño visual.
- `app.js`: lógica y conexión Supabase.
- `config.js`: URL y publishable key pública.
- `schema.sql`: esquema y políticas RLS ya aplicados al proyecto remoto y copia de referencia.

## Configuración de administración
1. En Supabase abre Authentication > Users.
2. Crea el usuario con el correo que Roberto confirme. Define una contraseña segura para ese usuario.
3. Copia el UUID del usuario creado.
4. En SQL Editor ejecuta (sustituyendo UUID y correo):
   `insert into public.admin_users(user_id,email) values ('UUID_DEL_USUARIO','correo@ejemplo.com');`
5. El panel privado ya podrá iniciar sesión con ese correo y contraseña.

El usuario debe estar en `admin_users` para poder consultar reservas. No existe una contraseña predeterminada dentro del sitio.

## Publicar en GitHub Pages
1. Crea un repositorio NUEVO llamado `nk-nail-studio` (no uses el repositorio de la invitación).
2. Sube todos los archivos de esta carpeta a la raíz del repositorio.
3. En GitHub abre Settings > Pages.
4. En Build and deployment selecciona Deploy from a branch, rama `main`, carpeta `/ (root)`, y guarda.
5. Espera la publicación. GitHub mostrará la URL de la página.

## Importante
- Este es un prototipo para mostrar y probar el flujo. Antes de recibir reservas reales, cambia los horarios de demostración, confirma los precios reales, el WhatsApp del estudio y el correo administrador.
- Los horarios ocupados se muestran en la agenda. La solicitud todavía se puede enviar para esos horarios durante esta demostración; el estudio revisa y confirma manualmente.
- La publishable key del frontend es pública por diseño; nunca agregues una service_role/secret key al navegador.
