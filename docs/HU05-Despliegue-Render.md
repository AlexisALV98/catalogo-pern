# HU05 – Despliegue del catálogo de productos en Render

## 1. Introducción

Como parte de la quinta jornada del proyecto Catálogo de productos con PERN, correspondiente a la Unidad 4 de la asignatura de Ingeniería de Software, se realizó el despliegue de la aplicación en Render con la finalidad de permitir su acceso mediante Internet y comprobar el funcionamiento de las tecnologías utilizadas durante su desarrollo.

El proyecto integra PostgreSQL, Express, React y Node.js, utilizando Neon como servicio de alojamiento de la base de datos y Render como plataforma de despliegue. Asimismo, cuenta con un sistema de autenticación mediante JWT y un control de acceso basado en los roles de administrador y visitante.

## 2. Historia de usuario

**Identificador:** HU05.

**Nombre:** Usar el catálogo publicado.

**Descripción:** Como integrante del equipo, quiero abrir el catálogo desde otra computadora para comprobar la entrega.

### Criterios de aceptación

- La aplicación debe estar disponible mediante una URL pública.
- El frontend debe compilarse correctamente.
- El backend debe establecer comunicación con PostgreSQL.
- Los productos almacenados deben visualizarse correctamente.
- Las operaciones CRUD deben funcionar en un entorno de práctica con acceso controlado.
- Los visitantes únicamente deben tener permisos de consulta.
- La aplicación debe poder abrirse desde otra computadora.

## 3. Tecnologías utilizadas

| Tecnología | Función dentro del proyecto |
|---|---|
| PostgreSQL | Almacenamiento persistente de productos y usuarios. |
| Neon | Alojamiento de la base de datos PostgreSQL en la nube. |
| Express | Desarrollo de la API REST y procesamiento de solicitudes HTTP. |
| React | Desarrollo de la interfaz de usuario. |
| Node.js | Entorno de ejecución del servidor. |
| Vite | Compilación del frontend para producción. |
| Render | Alojamiento y despliegue de la aplicación. |
| GitHub | Control de versiones y almacenamiento del código fuente. |
| JWT | Autenticación y gestión de sesiones. |
| bcryptjs | Generación y validación de hashes de contraseñas. |
| Zod | Validación de los datos recibidos por la API. |
| dotenv | Administración de variables de entorno en desarrollo. |

## 4. Arquitectura del despliegue

Para el despliegue se utilizó un único Web Service en Render, encargado de ejecutar el servidor Express y proporcionar los archivos compilados del frontend de React.

El funcionamiento de la arquitectura consiste en que el usuario accede a la aplicación mediante un navegador web. React presenta la interfaz y realiza las solicitudes correspondientes a la API REST. Express recibe las solicitudes, valida los datos y los permisos del usuario, ejecuta las operaciones necesarias en PostgreSQL y devuelve las respuestas correspondientes.

La base de datos se encuentra alojada en Neon, permitiendo que los productos y usuarios permanezcan almacenados independientemente del estado del servidor en Render.

Esta arquitectura permite mantener el frontend y el backend bajo un mismo dominio, simplificando la configuración del despliegue y la comunicación entre los componentes.

## 5. Configuración del servicio en Render

Se creó un Web Service en Render utilizando el repositorio compartido del equipo en GitHub.

Debido a que el repositorio pertenece a otro integrante del equipo, se utilizó la opción Public Git Repository, proporcionando directamente la URL del repositorio.

**Repositorio:**

https://github.com/AlexisALV98/catalogo-pern

Para configurar el servicio se tomó como referencia el archivo `render.yaml`, previamente integrado en la rama principal del proyecto.

### Configuración utilizada

| Parámetro | Valor |
|---|---|
| Nombre del servicio | catalogo-pern |
| Lenguaje | Node.js |
| Rama | main |
| Región | Oregon (US West) |
| Root Directory | Raíz del repositorio |
| Build Command | npm run build |
| Start Command | npm start |
| Plan | Free |
| CPU | 0.1 CPU |
| Memoria RAM | 512 MB |
| Health Check Path | /api/health |
| Costo mensual | $0 USD |

### Comando de compilación

```bash
npm run build
```

Este comando ejecuta las instrucciones definidas en el archivo `package.json`, instalando las dependencias del proyecto y del frontend, para posteriormente generar la compilación de React mediante Vite.

### Comando de arranque

```bash
npm start
```

Este comando ejecuta el servidor mediante el archivo `backend/server.js`, permitiendo atender las solicitudes de la API y proporcionar la interfaz de usuario en producción.

## 6. Configuración de las variables de entorno

Para establecer la conexión con PostgreSQL y permitir el funcionamiento del sistema de autenticación, se configuraron las siguientes variables de entorno directamente en Render:

| Variable | Función |
|---|---|
| NODE_ENV | Establece el entorno de ejecución en production. |
| DATABASE_URL | Contiene la cadena de conexión a PostgreSQL en Neon. |
| JWT_SECRET | Clave secreta utilizada para firmar y verificar los tokens de autenticación. |

Los valores sensibles no se incorporaron al código fuente del repositorio.

También se verificó que el archivo `.env` utilizado durante las pruebas locales se encuentra excluido del control de versiones mediante el siguiente comando:

```bash
git check-ignore .env
```

El resultado obtenido fue:

```text
.env
```

Esto confirmó que el archivo de configuración local se encuentra incluido en las reglas de exclusión de Git.

El archivo `.env.example` permanece disponible en el repositorio como plantilla para identificar las variables necesarias para ejecutar el proyecto.

## 7. Configuración y conexión con Neon

Para el despliegue se utilizó la base de datos previamente creada por el equipo en Neon, conservando los productos y usuarios existentes.

### Configuración de la base de datos

| Parámetro | Valor |
|---|---|
| Proyecto | catalogo-pern |
| Rama | production |
| Base de datos | neondb |
| Motor | PostgreSQL |
| Región | AWS US East 2 (Ohio) |
| Connection pooling | Activado |
| Conexión SSL | Habilitada |

La cadena de conexión se obtuvo desde el panel de Neon mediante la opción Connect y se configuró en Render utilizando la variable `DATABASE_URL`.

Para comprobar la existencia de las tablas se ejecutó la siguiente consulta SQL:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

El resultado confirmó la existencia de las siguientes tablas:

| Tabla | Descripción |
|---|---|
| products | Almacena los productos del catálogo. |
| users | Almacena las cuentas de usuario, hashes de contraseñas y roles. |

La conexión se estableció correctamente sin necesidad de crear una nueva base de datos ni modificar los registros existentes.

## 8. Ejecución del despliegue

Una vez configurado el Web Service y las variables de entorno, se inició el proceso de despliegue en Render.

Durante este procedimiento se realizaron las siguientes actividades:

1. Clonación del repositorio de GitHub.
2. Instalación de las dependencias del proyecto.
3. Compilación del frontend mediante Vite.
4. Generación de los archivos de producción de React.
5. Ejecución del servidor Express.
6. Verificación del endpoint de salud.
7. Publicación de la aplicación mediante una URL pública.

El proceso concluyó exitosamente, mostrando los siguientes mensajes en Render:

```text
Build successful
Deploy succeeded | Live
catalogo-pern is live!
```

### Resultados del despliegue

| Indicador | Resultado |
|---|---|
| Estado | Deploy succeeded / Live |
| Duración | 52.3 segundos |
| Commit desplegado | 01f51e6 |
| Health Check | HTTP 200 |
| Fecha de despliegue | 30 de noviembre de 2026 |
| Estado del servidor | Operativo |

La aplicación quedó disponible mediante la siguiente URL:

https://catalogo-pern-n10j.onrender.com/

## 9. Verificación de la API REST

### 9.1. Verificación del estado del servidor

Se realizó una solicitud GET al endpoint de salud:

https://catalogo-pern-n10j.onrender.com/api/health

La respuesta obtenida fue:

```json
{
  "success": true,
  "status": "ok"
}
```

Los registros de Render mostraron respuestas HTTP 200, confirmando que el servidor Express se encuentra funcionando correctamente.

### 9.2. Consulta de productos

Se realizó una solicitud GET al endpoint:

https://catalogo-pern-n10j.onrender.com/api/products

La API recuperó correctamente los productos almacenados en PostgreSQL.

| ID | Producto | Precio |
|---|---|---:|
| 3 | Teclado mecánico | $1,599.90 |
| 2 | Reloj minimalista | $1,249.50 |
| 1 | Audífonos inalámbricos | $899.00 |

Los productos también se visualizaron correctamente desde la interfaz de React, incluyendo sus nombres, precios e imágenes.

Este resultado confirmó la integración entre el frontend, la API REST y la base de datos alojada en Neon.

## 10. Identificación y solución de una incidencia de autenticación

Durante las pruebas iniciales se presentó un error al intentar iniciar sesión con la cuenta de administrador.

La API respondió con el código HTTP 401 Unauthorized y el siguiente mensaje:

```json
{
  "success": false,
  "message": "Correo o contraseña incorrectos"
}
```

Para identificar el origen del problema se verificó inicialmente la existencia de los usuarios registrados en PostgreSQL mediante la siguiente consulta:

```sql
SELECT id, email, role
FROM public.users
ORDER BY id;
```

Se obtuvieron los siguientes resultados:

| ID | Correo electrónico | Rol |
|---|---|---|
| 1 | admin@catalogo.test | admin |
| 2 | visitante@catalogo.test | visitante |

Al confirmar la existencia de ambas cuentas, se revisó el archivo `package.json` y el script `backend/scripts/createUsers.js`, encargado de generar los hashes de las contraseñas utilizando bcryptjs.

Posteriormente, se realizaron comparaciones entre las contraseñas proporcionadas y los hashes almacenados en PostgreSQL. Inicialmente, ambas comparaciones devolvieron `false`.

Se identificó que las contraseñas utilizadas no correspondían con las credenciales originales configuradas por el integrante responsable de la base de datos.

Después de obtener las credenciales correctas y actualizar únicamente el archivo `.env` local, se realizaron nuevamente las comparaciones mediante bcryptjs.

Los resultados fueron:

```text
admin@catalogo.test admin true
visitante@catalogo.test visitante true
```

Finalmente, se comprobó el inicio de sesión exitoso con ambas cuentas en la aplicación publicada.

La incidencia fue solucionada sin modificar las contraseñas almacenadas en PostgreSQL, sin eliminar usuarios, sin alterar los productos existentes y sin realizar un nuevo despliegue en Render.

## 11. Pruebas funcionales del CRUD

Para comprobar el funcionamiento de las operaciones CRUD en producción, se inició sesión con la cuenta de administrador y se utilizó un producto ficticio, evitando modificar los productos originales del catálogo.

### 11.1. Creación de productos (CREATE)

Se utilizó la opción Agregar producto para registrar un nuevo elemento en el catálogo.

Los datos utilizados fueron:

| Campo | Valor |
|---|---|
| Nombre | Mouse inalámbrico |
| Precio | $599.90 |
| Imagen | Imagen de referencia mediante URL |

Después de registrar el producto, se recargó la página para comprobar que permanecía almacenado.

**Resultado:** Exitoso. El producto se registró correctamente y permaneció disponible después de recargar la aplicación, confirmando su almacenamiento persistente en PostgreSQL.

### 11.2. Consulta de productos (READ)

Se comprobó la visualización de los productos desde la interfaz de React y mediante el endpoint GET /api/products.

La aplicación mostró correctamente los nombres, precios e imágenes de los productos existentes.

**Resultado:** Exitoso. Los registros fueron recuperados correctamente desde PostgreSQL mediante la API REST.

### 11.3. Actualización de productos (UPDATE)

Se utilizó la opción Editar para modificar el producto registrado durante la prueba de creación.

| Campo | Valor original | Valor actualizado |
|---|---|---|
| Nombre | Mouse inalámbrico | Mouse inalámbrico Logitech |
| Precio | $599.90 | $749.90 |
| Imagen | Imagen original | Sin cambios |

Después de guardar los cambios, se recargó la página y se comprobó que la información actualizada permanecía almacenada.

**Resultado:** Exitoso. Los cambios se guardaron correctamente en PostgreSQL y se visualizaron en la aplicación publicada.

### 11.4. Eliminación de productos (DELETE)

Se utilizó la opción Eliminar sobre el producto ficticio creado durante las pruebas anteriores.

Después de confirmar la eliminación, se recargó la página para verificar que el producto ya no aparecía en el catálogo.

**Resultado:** Exitoso. El producto fue eliminado de forma persistente, conservando únicamente los tres productos originales del catálogo.

### 11.5. Resumen de las operaciones CRUD

| Operación | Método HTTP | Endpoint | Resultado |
|---|---|---|---|
| Crear | POST | /api/products | Exitoso |
| Consultar | GET | /api/products | Exitoso |
| Actualizar | PUT | /api/products/:id | Exitoso |
| Eliminar | DELETE | /api/products/:id | Exitoso |

Las cuatro operaciones principales fueron comprobadas satisfactoriamente desde la aplicación publicada en Render.

## 12. Validación de autenticación y control de acceso

La aplicación implementa un sistema de autenticación que permite diferenciar los permisos de los usuarios mediante los roles de administrador y visitante.

### 12.1. Rol de administrador

Se inició sesión correctamente con la cuenta de administrador.

La interfaz habilitó las opciones para agregar, editar y eliminar productos, además de permitir la consulta del catálogo.

Se comprobó el funcionamiento de las cuatro operaciones CRUD utilizando este rol.

### 12.2. Rol de visitante

Se inició sesión correctamente con la cuenta de visitante.

La interfaz mostró los productos disponibles y la opción para visualizar su información. Sin embargo, los botones para agregar, editar y eliminar productos no se encontraban disponibles.

Este comportamiento confirmó que la interfaz presenta las funcionalidades correspondientes al rol del usuario autenticado.

### 12.3. Matriz de permisos

| Funcionalidad | Sin sesión | Visitante | Administrador |
|---|---|---|---|
| Consultar productos | Permitido | Permitido | Permitido |
| Visualizar productos | Permitido | Permitido | Permitido |
| Crear productos | Restringido | Restringido | Permitido |
| Editar productos | Restringido | Restringido | Permitido |
| Eliminar productos | Restringido | Restringido | Permitido |

## 13. Pruebas de autorización en la API REST

Para comprobar que las restricciones de acceso no dependieran únicamente de la interfaz de usuario, se realizaron solicitudes directamente a la API REST utilizando las herramientas de desarrollo del navegador.

Se utilizó el siguiente código JavaScript para enviar una solicitud de creación de productos:

```javascript
fetch('/api/products', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: '{}'
}).then(r => console.log(r.status));
```

### 13.1. Solicitud de un visitante autenticado

Se ejecutó la solicitud mientras se encontraba activa una sesión con el rol de visitante.

El resultado obtenido fue:

```text
POST /api/products 403 (Forbidden)
```

El código HTTP 403 confirmó que el usuario se encontraba autenticado, pero no contaba con los permisos necesarios para registrar productos.

### 13.2. Solicitud de un usuario sin sesión

Se cerró la sesión del visitante y se ejecutó nuevamente la solicitud.

El resultado obtenido fue:

```text
401 (Unauthorized)
```

El código HTTP 401 confirmó que el servidor requiere autenticación para realizar operaciones de creación de productos.

### 13.3. Solicitud de un administrador autorizado

Durante las pruebas funcionales del CRUD se comprobó que el administrador puede registrar productos correctamente y que estos permanecen almacenados en PostgreSQL.

### Resumen de las pruebas de autorización

| Escenario | Resultado esperado | Resultado obtenido |
|---|---|---|
| Usuario sin sesión | HTTP 401 Unauthorized | HTTP 401 |
| Visitante autenticado | HTTP 403 Forbidden | HTTP 403 |
| Administrador autenticado | Creación permitida | Operación exitosa |
| Consulta pública | Acceso permitido | Operación exitosa |

Los resultados demostraron que la ruta de creación de productos cuenta con controles de autenticación y autorización implementados en el backend.

## 14. Consideraciones de seguridad

Durante el despliegue se utilizaron variables de entorno para mantener separadas las credenciales del código fuente.

Las contraseñas de los usuarios se encuentran almacenadas mediante hashes generados con bcryptjs, evitando su almacenamiento directo en texto plano.

El sistema de autenticación utiliza JWT para gestionar las sesiones, mientras que los roles permiten diferenciar las operaciones disponibles para cada usuario.

También se comprobó que el archivo `.env` se encuentra excluido del repositorio mediante `.gitignore`.

Como medida adicional de seguridad, se identificó la necesidad de coordinar con el equipo la renovación de las credenciales que quedaron expuestas durante el intercambio de configuraciones.

Durante la instalación local de las dependencias, npm reportó 19 vulnerabilidades de severidad moderada. No se realizaron actualizaciones forzadas para evitar introducir incompatibilidades en el proyecto, por lo que su revisión permanece pendiente.

## 15. Limitaciones del despliegue

La aplicación utiliza el plan gratuito de Render, el cual puede suspender temporalmente el servicio durante periodos de inactividad.

Como consecuencia, la primera solicitud después de un periodo sin actividad puede tardar 50 segundos o más en recibir una respuesta.

Esta limitación corresponde al funcionamiento del plan de alojamiento y no representa necesariamente un error en la implementación del proyecto.

## 17. Enlaces del proyecto

**Repositorio de GitHub:**

https://github.com/AlexisALV98/catalogo-pern

**Aplicación desplegada en Render:**

https://catalogo-pern-n10j.onrender.com/

**Endpoint de salud:**

https://catalogo-pern-n10j.onrender.com/api/health

**Endpoint de productos:**

https://catalogo-pern-n10j.onrender.com/api/products

**Pull Request correspondiente a la implementación de HU05:**

https://github.com/AlexisALV98/catalogo-pern/pull/13

**Commit desplegado:** `01f51e6`

**Rama:** `main`

**Etiqueta de liberación prevista:** `u4-j5`

## 18. Conclusión

Durante la quinta jornada se logró desplegar satisfactoriamente la aplicación Catálogo de productos con PERN mediante Render, integrando el frontend desarrollado con React, el backend implementado con Express y Node.js, y la base de datos PostgreSQL alojada en Neon.

Las pruebas realizadas permitieron comprobar el funcionamiento de las cuatro operaciones CRUD, verificando que los registros y modificaciones permanecieran almacenados después de recargar la aplicación.

Asimismo, se identificó y solucionó una incidencia relacionada con las credenciales de autenticación mediante consultas SQL de lectura y comparaciones de contraseñas con bcryptjs, sin modificar los usuarios ni los registros existentes en la base de datos.

Se comprobó el funcionamiento de los roles de administrador y visitante, así como la protección de la ruta de creación de productos mediante las respuestas HTTP 401 y 403 para solicitudes no autorizadas.

El desarrollo de esta jornada permitió aplicar conocimientos relacionados con el despliegue de aplicaciones web, la administración de variables de entorno, la integración de servicios en la nube, la persistencia de datos y la validación funcional de una aplicación en producción.

El despliegue técnico se considera exitoso y la aplicación se encuentra disponible públicamente. La liberación definitiva de la HU05 permanece sujeta a las comprobaciones pendientes y a la revisión correspondiente por parte del equipo.