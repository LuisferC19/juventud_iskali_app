# Juventud Iskali App

Aplicación móvil multiplataforma para voluntariado y coordinación de Juventud Iskali.

## Desarrollo

```bash
npm install
npx expo start
```

La aplicación usa Expo Router y sus vistas están en `src/app/`.

## Conexión con Laravel

Configura `EXPO_PUBLIC_ISKALI_API_URL` en `.env.local` con la URL accesible de la API. El archivo
local inicial usa `http://localhost:8000/api`; para un teléfono físico, cambia `localhost` por la IP
LAN del equipo que ejecuta Laravel. No incluyas contraseñas ni claves en esta URL.

En `C:\laragon\www\JuventudIskaliLaravel`, instala las dependencias y aplica las migraciones
(incluida la tabla de tokens de acceso):

```powershell
composer install
php artisan migrate
php artisan serve --host 127.0.0.1 --port 8000
```

La API ofrece `POST /api/login`, `GET /api/me` y `DELETE /api/logout`. La gestión de actividades
usa `GET /api/activities`; el área de voluntariado consulta `GET /api/mobile/activities` y permite
inscribirse o cancelar antes del inicio con `POST /api/mobile/activities/{id}/signup` y
`DELETE /api/mobile/activities/{id}/signup`. Un voluntario inscrito puede solicitar su credencial
con `POST /api/mobile/activities/{id}/credential`: el QR se habilita 30 minutos antes de iniciar y
vence dos horas después. Coordinación registra la asistencia al validar ese QR. El login admite
voluntarios activos, coordinadores y directiva; respeta el rol `superadmin` como solo WEB, según la
base. Los tokens se almacenan cifrados (solo se guarda su hash en la base), vencen en 30 días y los
de Android/iOS se guardan en SecureStore; en web solo permanecen en memoria y será necesario
iniciar sesión después de recargar la página.

Configura `EXPO_PUBLIC_ISKALI_API_URL` como la URL completa de la API, por ejemplo
`http://192.168.1.20:8000/api` si pruebas en un teléfono conectado a la misma red. No uses
`localhost` en un teléfono físico: inicia Laravel con `--host 0.0.0.0` y usa la IP LAN del equipo
que lo ejecuta. El endpoint debe ser accesible desde el dispositivo y la base de datos configurada
en Laravel debe contener las tablas `usuarios`, `roles`, `actividades`, `actividad_inscripciones` y
`asistencia_voluntarios`.

## Vistas incluidas

- Acceso y recuperación de contraseña en tres pasos.
- Voluntariado: inicio, credencial QR, actividades, perfil, tienda de canjes y notificaciones.
- Coordinación: inicio, pase de lista, evidencia fotográfica, perfil y notificaciones.

## Estado de integración

El inicio de sesión usa las cuentas activas de las tablas `usuarios` y `roles`. Las pantallas que
aún no tienen endpoints conectados conservan datos de demostración; esto incluye el canje de
premios, las evidencias y el pase de lista.
