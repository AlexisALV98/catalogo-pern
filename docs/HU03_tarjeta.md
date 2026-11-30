# Tarjeta del tablero (GitHub Projects) — HU03

Copia desde **Historia** hasta antes de *Comandos de Git* en la descripción del issue **HU03 · Editar**.

---

**Historia:** Como responsable del catálogo, quiero cambiar los datos de un producto para mantener la información vigente.

| Campo | Valor |
|-------|-------|
| Jornada | 3 |
| Responsable (implementa) | Alexis Acosta Alvarez |
| Revisor | `<nombre de otra persona del equipo>` |
| Depende de | HU02 |
| Rama | `feature/hu03-editar` |
| Pull request | `<enlace al PR>` |
| Commit integrado en main | `<hash del merge>` |
| Etiqueta | `u4-j3` |

### Criterios de aceptación
- [ ] Una edición válida responde **200** y el cambio persiste al recargar.
- [ ] Un ID inexistente recibe **404**.
- [ ] Si falla la edición, la vista muestra el error y conserva el último dato confirmado en el catálogo.

### Subtareas técnicas
- [ ] Validación del parámetro `:id` (entero positivo)
- [ ] `GET /api/products/:id` para cargar el producto
- [ ] `PUT /api/products/:id` con el formulario completo (mismo DTO del alta)
- [ ] Pantalla de producto en React (`/product/:id`) con el último dato confirmado y el formulario
- [ ] Botón "Editar" en cada tarjeta
- [ ] Pruebas Jest + Supertest (`backend/tests/products.put.test.js`)
- [ ] Carpeta HU03 en Postman
- [ ] Explicación del flujo (`docs/HU03_flujo.md`)

### Evidencia (adjuntar capturas)
- [ ] React: edición guardada y visible tras recargar
- [ ] React: edición con precio inválido mostrando el error y el dato anterior conservado
- [ ] React o Postman: ID inexistente → 404 / "Producto no encontrado"
- [ ] Terminal: `npm test` con las pruebas de HU03 en verde

### Bloqueos
Ninguno. *(Si aparece uno: causa + siguiente paso.)*
