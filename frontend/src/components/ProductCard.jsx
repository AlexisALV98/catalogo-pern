// Imagen de respaldo local (no depende de internet) por si la URL falla
const FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#e5e7eb"/><text x="50%" y="50%" font-family="sans-serif" font-size="28" fill="#6b7280" text-anchor="middle" dominant-baseline="middle">Sin imagen</text></svg>'
  );

const formatPrice = (value) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(Number(value));

export default function ProductCard({ product }) {
  return (
    <article className="card bg-base-100 shadow-md hover:shadow-xl transition-shadow" data-testid="product-card">
      <figure className="h-56 bg-base-200">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK) e.currentTarget.src = FALLBACK;
          }}
        />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{product.name}</h2>
        <p className="text-2xl font-bold text-primary">{formatPrice(product.price)}</p>
      </div>
    </article>
  );
}
