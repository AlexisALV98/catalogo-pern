import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { LogInIcon, LogOutIcon, ShoppingBagIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

export default function Navbar() {
  const { user, checking, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    toast.success("Sesión cerrada");
  };

  return (
    <header className="navbar bg-base-100/80 backdrop-blur border-b border-base-content/10 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto w-full px-4 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <ShoppingBagIcon className="size-7 text-primary" />
          Catálogo PERN
        </Link>

        {!checking &&
          (user ? (
            <div className="flex items-center gap-2" data-testid="session">
              <span className="hidden sm:inline text-sm opacity-70">{user.email}</span>
              <span className={`badge ${user.role === "admin" ? "badge-primary" : "badge-ghost"}`}>{user.role}</span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <LogOutIcon className="size-4" /> Salir
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="badge badge-ghost">visitante</span>
              <Link to="/login" className="btn btn-outline btn-sm">
                <LogInIcon className="size-4" /> Iniciar sesión
              </Link>
            </div>
          ))}
      </div>
    </header>
  );
}
