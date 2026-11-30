import { Link } from "react-router-dom";
import { ShoppingBagIcon } from "lucide-react";

export default function Navbar() {
  return (
    <header className="navbar bg-base-100/80 backdrop-blur border-b border-base-content/10 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto w-full px-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <ShoppingBagIcon className="size-7 text-primary" />
          Catálogo PERN
        </Link>
        <span className="badge badge-outline">Entrega 2 · CRUD</span>
      </div>
    </header>
  );
}
