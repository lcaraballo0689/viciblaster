# Guía de Configuración del Sistema

## 📋 Descripción General

El panel de administración de Vicidial incluye una sección de configuración completa que permite personalizar todos los aspectos del sistema desde la interfaz de usuario.

## 🔧 Acceso a la Configuración

⚠️ **Importante**: La sección de Configuración solo está disponible para el usuario **desarrollo**.

### Usuarios del Sistema

| Usuario | Contraseña | Permisos |
|---------|-----------|----------|
| `admin` | `admin` | Acceso completo excepto configuración |
| `desarrollo` | `desarrollo` | Acceso completo incluyendo configuración |

### Cómo Acceder

1. Iniciar sesión con el usuario `desarrollo`
2. Hacer clic en "Configuración" en el sidebar
3. O hacer clic en el menú de usuario > "Configuración"

## 📑 Secciones de Configuración

### 1. Backend

Configura la conexión con el servidor backend de Node.js.

**Configuraciones:**
- **URL del API**: URL base para peticiones HTTP REST
  - Ejemplo: `http://localhost:3001/api`
  - Producción: `https://your-domain.com/api`

- **URL de WebSocket**: URL para conexión Socket.IO
  - Ejemplo: `http://localhost:3001`
  - Producción: `https://your-domain.com`

**Prueba de Conexión:**
- Usa el botón "Probar Conexión" para verificar la conectividad
- Muestra estado de éxito o error

### 2. Vicidial

Credenciales y configuración para la API de Vicidial.

**Configuraciones:**
- **URL de Vicidial API**: URL completa de la API de Vicidial
  - Ejemplo: `http://your-server/vicidial/non_agent_api.php`

- **Usuario API**: Usuario de Vicidial con permisos de API
  - Debe tener `user_level` 8 o superior
  - Permisos habilitados según funciones necesarias

- **Contraseña API**: Contraseña del usuario API
  - Se guarda localmente en localStorage
  - No se envía directamente desde el frontend

> ⚠️ **Nota de Seguridad**: Estas credenciales se guardan en localStorage del navegador. En producción, considera implementar un sistema de autenticación más seguro.

### 3. Dashboard

Personaliza la experiencia del dashboard.

**Configuraciones:**
- **Actualización Automática**: Activa/desactiva la actualización automática de datos
  - Por defecto: Activado

- **Intervalo de Actualización**: Frecuencia de actualización en milisegundos
  - Por defecto: 5000ms (5 segundos)
  - Rango recomendado: 3000ms - 30000ms

- **Notificaciones**: Activa/desactiva notificaciones del sistema
  - Por defecto: Activado

- **Elementos por Página**: Número de elementos a mostrar en listas
  - Por defecto: 20
  - Rango: 10-100

- **Formato de Fecha**: Formato para mostrar fechas
  - Por defecto: `YYYY-MM-DD`
  - Ejemplos: `DD/MM/YYYY`, `MM-DD-YYYY`

- **Zona Horaria**: Zona horaria para mostrar fechas y horas
  - Por defecto: `America/Mexico_City`
  - Formato: [IANA Time Zone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)

### 4. Avanzado

Configuraciones técnicas y de depuración.

⚠️ **Advertencia**: Modifica estas opciones solo si sabes lo que estás haciendo.

**Configuraciones:**
- **Timeout de Peticiones**: Tiempo máximo de espera para peticiones HTTP
  - Por defecto: 30000ms (30 segundos)
  - Rango: 5000ms - 120000ms

- **Máximo de Reintentos**: Reintentos en caso de fallo de conexión
  - Por defecto: 3
  - Rango: 0-10

- **Modo Debug**: Muestra información detallada en la consola
  - Por defecto: Desactivado
  - Útil para desarrollo y resolución de problemas

**Información del Sistema:**
- Versión de la aplicación
- Fecha de build
- Navegador utilizado

## 💾 Persistencia de Configuración

Todas las configuraciones se guardan automáticamente en `localStorage` del navegador.

**Ubicación:** `localStorage.systemSettings`

**Formato:**
```json
{
  "apiUrl": "http://localhost:3001/api",
  "socketUrl": "http://localhost:3001",
  "autoRefreshInterval": 5000,
  "enableAutoRefresh": true,
  ...
}
```

## 🔄 Restablecer Configuración

Para volver a los valores por defecto:

1. Ir a Configuración
2. Hacer clic en "Restablecer"
3. Guardar los cambios

Esto eliminará todas las personalizaciones y volverá a los valores predeterminados.

## 🔌 Uso Programático

### Hook useSettings

Puedes acceder a la configuración desde cualquier componente:

```typescript
import { useSettings } from '../hooks/useSettings';

function MyComponent() {
  const { settings, saveSettings, getSetting } = useSettings();
  
  // Obtener una configuración
  const apiUrl = getSetting('apiUrl');
  
  // Actualizar una configuración
  const updateApiUrl = (newUrl: string) => {
    saveSettings({ apiUrl: newUrl });
  };
  
  return <div>{apiUrl}</div>;
}
```

### Servicios API y Socket

Los servicios automáticamente cargan la configuración guardada:

```typescript
// services/api.ts
// Usa automáticamente settings.apiUrl

// services/socket.ts  
// Usa automáticamente settings.socketUrl
```

## 🛠️ Configuración de Desarrollo vs Producción

### Desarrollo

```env
# .env
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=http://localhost:3001
```

### Producción

```env
# .env.production
VITE_API_URL=https://your-domain.com/api
VITE_SOCKET_URL=https://your-domain.com
```

## 📝 Variables de Entorno

Las siguientes variables de entorno se pueden sobrescribir desde la configuración:

| Variable | Descripción | Por Defecto |
|----------|-------------|-------------|
| `VITE_API_URL` | URL del API backend | `http://localhost:3001/api` |
| `VITE_SOCKET_URL` | URL de Socket.IO | `http://localhost:3001` |

## 🔐 Seguridad

### Buenas Prácticas

1. **No guardar credenciales sensibles en localStorage**
   - Considera usar autenticación JWT
   - Implementa refresh tokens

2. **Validar URLs**
   - Las URLs de backend deben ser de fuentes confiables
   - Implementa validación de CORS en el backend

3. **HTTPS en Producción**
   - Siempre usa HTTPS en producción
   - Configura certificados SSL válidos

4. **Auditoría**
   - Revisa regularmente las configuraciones
   - Monitorea accesos a la API

## 🐛 Resolución de Problemas

### No se puede conectar al backend

1. Verificar que el backend esté corriendo
2. Comprobar la URL del API en Configuración
3. Revisar CORS en el servidor
4. Usar "Probar Conexión" para diagnosticar

### Configuración no se guarda

1. Verificar permisos de localStorage
2. Comprobar que no haya errores en consola
3. Intentar en modo incógnito
4. Limpiar caché del navegador

### Modo Debug

Activa el modo debug para ver información detallada:
1. Ir a Configuración > Avanzado
2. Activar "Modo Debug"
3. Abrir consola del navegador (F12)
4. Revisar logs detallados

## 📚 Recursos Adicionales

- [Documentación de Vicidial API](https://www.vicidial.org/docs/NON-AGENT_API.txt)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [Backend README](/server/README.md)

---

Última actualización: 2025-01-24
