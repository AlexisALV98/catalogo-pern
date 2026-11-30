import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeftIcon } from "lucide-react";
import { useProductStore } from "../store/useProductStore";
import ProductForm from "../components/ProductForm";
import { formatPrice, onImageError } from "../lib/format";

// HU03 · Pantalla de producto: carga por ID y guarda el formulario completo con PUT
export default function ProductPage() {
  const { id } = useParams();
  const { currentProduct, productLoading, productError, fetchProduct, updateProduct } = useProductStore();
  const [fieldErrors, setFieldErrors] = useState({});
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    fetchProduct(id);
  }, [id, fetchProduct]);

  const handleSave = async (form) => {
    const result = await updateProduct(id, form);
    if (result.ok) {
      setFieldErrors({});
      setSaveError(null);
      toast.success("Cambios guardados");
    } else {
      // Se muestra el error y se conserva el último dato confirmado (no se toca el catálogo)
      setFieldErrors(result.fieldErrors);
      setSaveError(result.status === 404 ? "El producto ya no existe" : result.message);
    }
  };

  const back = (
    <Link to="/" className="btn btn-ghost mb-6">
      <ArrowLeftIcon className="size-4" /> Volver al catálogo
    </Link>
  );

  if (productLoading) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        {back}
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg" />
        </div>
      </main>
    );
  }

  if (productError || !currentProduct) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        {back}
        <div role="alert" className="alert alert-error">
          <span>{productError?.status === 404 ? "Producto no encontrado" : productError?.message ?? "Producto no encontrado"}</span>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      {back}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Último dato confirmado por la API */}
        <section className="card bg-base-100 shadow-md" data-testid="confirmed-product">
          <figure className="h-64 bg-base-200">
            <img src={currentProduct.image} alt={currentProduct.name} className="w-full h-full object-cover" onError={onImageError} />
          </figure>
          <div className="card-body">
            <span className="badge badge-success badge-outline">Guardado en el catálogo</span>
            <h2 className="card-title text-2xl">{currentProduct.name}</h2>
            <p className="text-2xl font-bold text-primary">{formatPrice(currentProduct.price)}</p>
          </div>
        </section>

        <section className="card bg-base-100 shadow-md">
          <div className="card-body">
            <h1 className="card-title text-2xl mb-2">Editar producto</h1>
            {saveError && (
              <div role="alert" className="alert alert-error mb-2" data-testid="save-error">
                <span>{saveError}. Se conservan los últimos datos guardados.</span>
              </div>
            )}
            <ProductForm
              key={currentProduct.id}
              initial={{ name: currentProduct.name, price: String(Number(currentProduct.price)), image: currentProduct.image }}
              submitLabel="Guardar cambios"
              onSubmit={handleSave}
              fieldErrors={fieldErrors}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
