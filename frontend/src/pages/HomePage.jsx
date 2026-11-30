import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PackageOpenIcon, PlusIcon, RefreshCwIcon } from "lucide-react";
import { useProductStore } from "../store/useProductStore";
import { useIsAdmin } from "../store/useAuthStore";
import ProductCard from "../components/ProductCard";
import AddProductModal from "../components/AddProductModal";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";

export default function HomePage() {
  const { products, loading, error, fetchProducts, deleteProduct } = useProductStore();
  const isAdmin = useIsAdmin();
  const [showAdd, setShowAdd] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // HU04 · solo se llama a la API después de confirmar
  const confirmDelete = async () => {
    setDeleting(true);
    const result = await deleteProduct(toDelete.id);
    setDeleting(false);
    if (result.ok) toast.success(`"${toDelete.name}" se eliminó del catálogo`);
    else toast.error(result.status === 404 ? "El producto ya no existía" : result.message);
    setToDelete(null);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-bold">Productos</h1>
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost btn-circle" onClick={fetchProducts} title="Recargar">
            <RefreshCwIcon className={`size-5 ${loading ? "animate-spin" : ""}`} />
          </button>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <PlusIcon className="size-5" /> Agregar producto
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="alert alert-error mb-8">
          <span>{error}</span>
        </div>
      )}

      {loading && products.length === 0 ? (
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg" />
        </div>
      ) : products.length === 0 && !error ? (
        // Estado vacío: la API respondió 200 con data: []
        <div className="flex flex-col items-center text-center py-20 gap-4" data-testid="empty-state">
          <div className="bg-base-200 rounded-full p-6">
            <PackageOpenIcon className="size-12 opacity-60" />
          </div>
          <h2 className="text-2xl font-semibold">No hay productos todavía</h2>
          <p className="opacity-70 max-w-sm">El catálogo está vacío. Cuando se registren productos aparecerán aquí.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onDelete={setToDelete} isAdmin={isAdmin} />
          ))}
        </div>
      )}

      <AddProductModal open={showAdd && isAdmin} onClose={() => setShowAdd(false)} />
      <ConfirmDeleteModal
        product={toDelete}
        deleting={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </main>
  );
}
