# Tarjeta del tablero (GitHub Projects) — HU04

Copia desde **Historia** hasta antes de *Comandos de Git* en la descripción del issue **HU04 · Eliminar**.

---

**Historia:** Como responsable del catálogo, quiero retirar un producto para que deje de aparecer.

| Campo | Valor |
|-------|-------|
| Jornada | 4 |
| Responsable (implementa) | Alexis Acosta Alvarez |
| Revisor | `<nombre de otra persona del equipo>` |
| Depende de | HU03 |
| Rama | `feature/hu04-eliminar` |
| Pull request | `<enlace al PR>` |
| Commit integrado en main | `<hash del merge>` |
| Etiqueta | `u4-j4` |

### Criterios de aceptación
- [ ] Cancelar conserva el producto.
- [ ] Confirmar devuelve **200** y lo retira de la lista, también después de recargar.
- [ ] Si el ID ya no existe, la API devuelve **404**.

### Subtareas técnicas
- [ ] `DELETE /api/products/:id`
- [ ] Modal de confirmación en React (cancelar no hace petición)
- [ ] Botón "Eliminar" en la tarjeta y en la pantalla de producto
- [ ] Caso automatizado Jest + Supertest (`backend/tests/products.delete.test.js`)
- [ ] Carpeta HU04 en Postman
- [ ] Explicación del flujo (`docs/HU04_flujo.md`)

### Evidencia (adjuntar capturas)
- [ ] React: modal de confirmación
- [ ] React: después de cancelar el producto sigue
- [ ] React: después de confirmar y recargar ya no aparece
- [ ] Postman: DELETE → 200 y DELETE repetido → 404
- [ ] Terminal: `npm test` con las pruebas de HU04 en verde

### Bloqueos
Ninguno. *(Si aparece uno: causa + siguiente paso.)*
