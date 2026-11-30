// HU04 · Confirmación antes de eliminar. Cancelar no hace ninguna petición.
export default function ConfirmDeleteModal({ product, onCancel, onConfirm, deleting }) {
  if (!product) return null;

  return (
    <div className="modal modal-open" role="alertdialog" aria-labelledby="delete-title">
      <div className="modal-box">
        <h3 id="delete-title" className="font-bold text-xl">¿Eliminar producto?</h3>
        <p className="py-4">
          Se eliminará <strong>{product.name}</strong> del catálogo. Esta acción no se puede deshacer.
        </p>
        <div className="modal-action">
          <button className="btn btn-ghost" onClick={onCancel} disabled={deleting}>
            Cancelar
          </button>
          <button className="btn btn-error" onClick={onConfirm} disabled={deleting}>
            {deleting && <span className="loading loading-spinner loading-sm" />}
            Sí, eliminar
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={deleting ? undefined : onCancel} />
    </div>
  );
}
