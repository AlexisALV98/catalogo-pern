import { Link } from "react-router-dom";
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { formatPrice, onImageError } from "../lib/format";

// isAdmin decide qué acciones se muestran (matriz de permisos INV01)
export default function ProductCard({ product, onDelete, isAdmin }) {
  return (
    <article className="card bg-base-100 shadow-md hover:shadow-xl transition-shadow" data-testid="product-card">
      <figure className="h-56 bg-base-200">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={onImageError}
        />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{product.name}</h2>
        <p className="text-2xl font-bold text-primary">{formatPrice(product.price)}</p>
        <div className="card-actions justify-end mt-2">
          {isAdmin ? (
            <>
              <Link
                to={`/product/${product.id}`}
                className="btn btn-sm btn-outline btn-info"
                aria-label={`Editar ${product.name}`}
              >
                <PencilIcon className="size-4" /> Editar
              </Link>
              <button
                className="btn btn-sm btn-outline btn-error"
                onClick={() => onDelete(product)}
                aria-label={`Eliminar ${product.name}`}
              >
                <Trash2Icon className="size-4" /> Eliminar
              </button>
            </>
          ) : (
            <Link to={`/product/${product.id}`} className="btn btn-sm btn-ghost" aria-label={`Ver ${product.name}`}>
              <EyeIcon className="size-4" /> Ver
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
