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
      </div>
    </article>
  );
}
