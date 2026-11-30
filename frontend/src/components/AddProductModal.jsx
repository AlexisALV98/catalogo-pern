import { useState } from "react";
import toast from "react-hot-toast";
import { useProductStore } from "../store/useProductStore";
import ProductForm from "./ProductForm";

// HU02 · Formulario de alta conectado a POST /api/products
export default function AddProductModal({ open, onClose }) {
  const addProduct = useProductStore((s) => s.addProduct);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);

  if (!open) return null;

  const close = () => {
    setFieldErrors({});
    setError(null);
    onClose();
  };

  const handleSubmit = async (form) => {
    const result = await addProduct(form);
    if (result.ok) {
      toast.success(`"${result.product.name}" se agregó al catálogo`);
      close();
    } else {
      setFieldErrors(result.fieldErrors);
      setError(result.message);
    }
  };

  return (
    <div className="modal modal-open" role="dialog" aria-labelledby="add-title">
      <div className="modal-box">
        <h3 id="add-title" className="font-bold text-xl mb-4">Agregar producto</h3>
        {error && (
          <div role="alert" className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}
        <ProductForm submitLabel="Guardar producto" onSubmit={handleSubmit} onCancel={close} fieldErrors={fieldErrors} />
      </div>
      <div className="modal-backdrop" onClick={close} />
    </div>
  );
}
