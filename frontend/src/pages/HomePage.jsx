import { useEffect } from "react";
import { PackageOpenIcon, RefreshCwIcon } from "lucide-react";
import { useProductStore } from "../store/useProductStore";
import ProductCard from "../components/ProductCard";

export default function HomePage() {
  const { products, loading, error, fetchProducts } = useProductStore();

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Productos</h1>
        <button className="btn btn-ghost btn-circle" onClick={fetchProducts} title="Recargar">
          <RefreshCwIcon className={`size-5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error && (
        <div role="alert" className="alert alert-error mb-8">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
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
          <p className="opacity-70 max-w-sm">
            El catálogo está vacío. Cuando se registren productos aparecerán aquí.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
