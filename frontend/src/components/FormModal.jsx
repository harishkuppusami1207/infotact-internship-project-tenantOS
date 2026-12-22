import { useState } from "react";
import "../styles/app.css";

export default function FormModal({ title, submitLabel = "Save", fields, initial = {}, onClose, onSubmit }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? f.options?.[0]?.value ?? ""]))
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="modal-back">
      <form className="panel modal" onSubmit={submit} role="dialog" aria-label={title}>
        <h2>{title}</h2>
        {fields.map(({ name, label, options, ...input }) => {
          const props = { name, value: values[name], onChange: (e) => setValues({ ...values, [name]: e.target.value }) };
          return (
            <label className="mfield" key={name}>
              <span>{label}</span>
              {options ? (
                <select {...props}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
              ) : (
                <input {...input} {...props} />
              )}
            </label>
          );
        })}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? "Saving..." : submitLabel}</button>
        </div>
      </form>
    </div>
  );
}
