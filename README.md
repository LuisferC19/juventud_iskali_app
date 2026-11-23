# Juventud Iskali App

Aplicación móvil multiplataforma para voluntariado y coordinación de Juventud Iskali.

## Desarrollo

```bash
npm install
npx expo start
```

La aplicación usa Expo Router y sus vistas están en `src/app/`. El punto de entrada muestra el
acceso normal; el ingreso de demostración abre la experiencia de voluntariado. Las rutas de
coordinación están disponibles para revisión mediante `/coordination/home`.

## Vistas incluidas

- Acceso y recuperación de contraseña en tres pasos.
- Voluntariado: inicio, credencial QR, actividades, perfil, tienda de canjes y notificaciones.
- Coordinación: inicio, pase de lista, evidencia fotográfica, perfil y notificaciones.

## Estado de integración

Las pantallas usan contenido de demostración y los recursos de `assets/images/`. El acceso no
valida cuentas; la recuperación acepta el código de demostración `123456` y no cambia credenciales
reales. La lectura de QR, carga de fotografías, guardado de cambios y canjes requieren integrar
servicios y almacenamiento antes de usarse en producción. El estado de lectura de notificaciones
solo se mantiene mientras la pantalla está abierta.
