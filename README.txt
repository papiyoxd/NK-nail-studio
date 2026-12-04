PIYOSRL — PUBLICACIÓN

1. En Supabase abre SQL Editor y ejecuta supabase-setup.sql.
2. En Supabase > Authentication > Users crea tu usuario con correo y contraseña propios. No compartas tu contraseña en el chat.
3. Abre config.js y pega la publishable key (o anon key heredada) donde dice PEGA_AQUI_TU_PUBLISHABLE_KEY. La URL ya está puesta. Nunca uses service_role.
4. Sube los archivos index.html, styles.css, app.js, config.js, supabase-setup.sql y README.txt a la raíz del repositorio GitHub.
5. GitHub > Settings > Pages > Deploy from a branch > main > /(root) > Save.

La aplicación guarda los datos en Supabase en una fila privada por usuario, protegida con RLS.
El inicio de sesión usa correo y contraseña de Supabase; el campo de usuario corto requiere backend adicional.

CRÉDITO PROVISIONAL: 55 cuotas x Bs 3.000 = Bs 165.000. Se precargan 24 cuotas pagadas (Bs 72.000) y 31 pendientes (Bs 93.000). Corrige los valores desde Editar contrato si al revisar el contrato son diferentes.
El taxímetro inicia en Bs 60/h, editable, y cobra proporcionalmente por tiempo transcurrido.

La clave publishable/anon es pública por diseño; nunca publiques una service_role o clave secreta. Esta es una primera versión: verifica registros y conserva respaldo de tu contrato.


RECUPERAR CONTRASEÑA
- El correo de acceso está precargado: Aguilarosinagarobertocarlos@gmail.com
- En la pantalla de acceso toca “Olvidé mi contraseña”.
- Supabase enviará un enlace a ese correo; desde el enlace podrás definir una contraseña nueva.
- En Supabase > Authentication > URL Configuration agrega como Site URL la dirección publicada de GitHub Pages y también esa misma dirección en Redirect URLs, terminando en /?reset=1 si el panel permite la ruta.
- Asegúrate de que el usuario de Authentication tenga registrado exactamente ese correo.
