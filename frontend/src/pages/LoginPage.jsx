import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { LockKeyholeIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

// INV01 · Pantalla de inicio de sesión
export default function LoginPage() {
  const { user, login } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    const result = await login(form.email, form.password);
    setSending(false);
    if (result.ok) {
      toast.success(`Bienvenido, ${result.user.email} (${result.user.role})`);
      navigate("/");
    } else {
      setError(result.message);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="card bg-base-100 shadow-xl w-full max-w-sm" noValidate>
        <div className="card-body gap-4">
          <div className="flex flex-col items-center gap-2 mb-2">
            <div className="bg-primary/10 text-primary rounded-full p-3">
              <LockKeyholeIcon className="size-7" />
            </div>
            <h1 className="text-2xl font-bold">Iniciar sesión</h1>
            <p className="text-sm opacity-70 text-center">El administrador puede agregar, editar y eliminar productos.</p>
          </div>

          {error && (
            <div role="alert" className="alert alert-error" data-testid="login-error">
              <span>{error}</span>
            </div>
          )}

          <label className="block">
            <span className="label-text font-medium mb-1 block">Correo</span>
            <input
              name="email"
              type="email"
              autoComplete="username"
              className="input input-bordered w-full"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoFocus
            />
          </label>
          <label className="block">
            <span className="label-text font-medium mb-1 block">Contraseña</span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              className="input input-bordered w-full"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>

          <button type="submit" className="btn btn-primary w-full" disabled={sending}>
            {sending && <span className="loading loading-spinner loading-sm" />}
            Entrar
          </button>
          <Link to="/" className="btn btn-ghost btn-sm">Seguir como visitante</Link>
        </div>
      </form>
    </main>
  );
}
