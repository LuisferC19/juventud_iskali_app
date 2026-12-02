# Juventud Iskali App

Aplicación móvil multiplataforma para voluntariado y coordinación de Juventud Iskali.

## Desarrollo

```bash
npm install
npx expo start
```

La aplicación usa Expo Router y sus vistas están en `src/app/`.

## Conexión con Laravel

Configura `EXPO_PUBLIC_ISKALI_API_URL` en `.env.local` con la URL accesible de la API. El valor
local de desarrollo está en `.env.local`; para otro equipo o dispositivo, usa la IP LAN del equipo
que ejecuta Laragon en lugar del dominio `.test`. No incluyas contraseñas ni claves en esta URL.

En `C:\laragon\www\JuventudIskaliLaravel`, instala las dependencias y aplica las migraciones:

```powershell
composer install
php artisan migrate
```

La API ofrece `POST /api/login`, `GET /api/me` y `DELETE /api/logout`, además del listado y CRUD
protegido de actividades en `/api/activities`. Los tokens de Android/iOS se guardan en SecureStore;
en web solo permanecen en memoria y será necesario iniciar sesión después de recargar la página.

## Vistas incluidas

- Acceso y recuperación de contraseña en tres pasos.
- Voluntariado: inicio, credencial QR, actividades, perfil, tienda de canjes y notificaciones.
- Coordinación: inicio, pase de lista, evidencia fotográfica, perfil y notificaciones.

## Estado de integración

El inicio de sesión usa las cuentas activas de las tablas `usuarios` y `roles`. Las pantallas que
aún no tienen endpoints conectados conservan datos de demostración; esto incluye el canje de
premios, las evidencias y el pase de lista.
