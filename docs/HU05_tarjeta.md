# Tarjeta del tablero (GitHub Projects) — HU05

Copia desde **Historia** en la descripción del issue **HU05 · Usar el catálogo publicado**.

---

**Historia:** Como integrante del equipo, quiero abrir el catálogo desde otra computadora para comprobar la entrega.

| Campo | Valor |
|-------|-------|
| Jornada | 5 |
| Responsable (implementa) | Alexis Acosta Alvarez |
| Revisor | `<nombre de otra persona del equipo>` |
| Depende de | HU04 |
| Rama | `feature/hu05-despliegue` |
| Pull request | `<enlace al PR>` |
| Commit integrado en main | `<hash del merge>` |
| Etiqueta | `u4-j5` |
| URL publicada | `<https://...onrender.com>` |

### Criterios de aceptación
- [ ] La URL abre en otro equipo y el catálogo carga datos de PostgreSQL.
- [ ] El CRUD se demuestra en el entorno publicado con datos ficticios y acceso controlado (login de administrador).

### Subtareas técnicas
- [ ] En producción Express sirve la compilación de React (`frontend/dist`)
- [ ] Scripts `build` y `start` para Render
- [ ] Política de contenido (Helmet) que permite imágenes https
- [ ] `trust proxy` y cookie `secure` en producción
- [ ] Variables de entorno en Render (`NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`)
- [ ] `render.yaml` (Blueprint opcional)
- [ ] Guía de despliegue (`docs/HU05_despliegue.md`) y README con instrucciones reproducibles

### Evidencia (adjuntar capturas)
- [ ] Panel de Render con el deploy en "Live"
- [ ] La app abierta desde otro equipo/celular con la URL pública
- [ ] CRUD como admin en la URL pública
- [ ] `/api/health` respondiendo ok
- [ ] Postman con `baseUrl` de Render en verde

### Bloqueos
Ninguno.
