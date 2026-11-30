import { Link } from "react-router-dom";
import { PencilIcon } from "lucide-react";
import { formatPrice, onImageError } from "../lib/format";

export default function ProductCard({ product }) {
  return (
    <article className="card bg-base-100 shadow-md hover:shadow-xl transition-shadow" data-testid="product-card">
      <figure className="h-56 bg-base-200">
        <img src={product.image} alt={product.name} loading="lazy" className="w-full h-full object-cover" onError={onImageError} />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{product.name}</h2>
        <p className="text-2xl font-bold text-primary">{formatPrice(product.price)}</p>
        <div className="card-actions justify-end mt-2">
          <Link to={`/product/${product.id}`} className="btn btn-sm btn-outline btn-info" aria-label={`Editar ${product.name}`}>
            <PencilIcon className="size-4" /> Editar
          </Link>
        </div>
      </div>
    </article>
  );
}
