import { useState } from "react";
import { onImageError } from "../lib/format";

const emptyForm = { name: "", price: "", image: "" };

// Formulario compartido por el alta (HU02) y la edición (HU03).
// noValidate: la validación real la hace la API con Zod y aquí se muestran sus mensajes.
export default function ProductForm({ initial = emptyForm, submitLabel, onSubmit, onCancel, fieldErrors = {} }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSubmit(form);
    setSaving(false);
  };

  const field = (name, label, props) => (
    <label className="form-control w-full">
      <span className="label-text font-medium mb-1 block">{label}</span>
      <input
        name={name}
        className={`input input-bordered w-full ${fieldErrors[name] ? "input-error" : ""}`}
        value={form[name]}
        onChange={change(name)}
        disabled={saving}
        {...props}
      />
      {fieldErrors[name] && (
        <span className="text-error text-sm mt-1 block" data-testid={`error-${name}`}>
          {fieldErrors[name]}
        </span>
      )}
    </label>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {field("name", "Nombre", { placeholder: "Ej. Teclado mecánico", autoFocus: true })}
      {field("price", "Precio (MXN)", { type: "number", step: "0.01", placeholder: "0.00", inputMode: "decimal" })}
      {field("image", "URL de la imagen", { type: "url", placeholder: "https://..." })}

      {form.image && (
        <img
          src={form.image}
          alt="Vista previa"
          onError={onImageError}
          className="w-full h-40 object-cover rounded-box bg-base-200"
        />
      )}

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving && <span className="loading loading-spinner loading-sm" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
