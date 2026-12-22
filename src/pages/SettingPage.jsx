import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useBranding } from "../context/BrandingContext";
import { updateSettings } from "../api/resourcesApi";
import { isHex, readableTextOn } from "../utils/color";
import AppLayout from "../components/AppLayout";
import "../styles/app.css";

// Admin only. Saves the company colour and tagline; every page re-themes at once.
export default function SettingsPage({ tenant }) {
  const { token } = useAuth();
  const branding = useBranding();
  const [color, setColor] = useState(branding.primaryColor);
  const [tagline, setTagline] = useState(branding.tagline || "");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const valid = isHex(color);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      branding.update(await updateSettings(token, { primaryColor: color, tagline }));
      setMsg({ ok: true, text: "Saved. The new colour is live for everyone in your company." });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    }
    setBusy(false);
  }

  return (
    <AppLayout title="Company settings">
      <main className="content">
        <section className="panel settings">
          <h2>{tenant.companyName} branding</h2>
          <p className="muted">Colour and tagline are shown to everyone in this company. The logo is set by the platform team.</p>
          <form onSubmit={save}>
            <label className="mfield"><span>Primary colour</span>
              <div className="color-row">
                <input type="color" value={valid ? color : "#000000"} onChange={(e) => setColor(e.target.value)} aria-label="Pick colour" />
                <input type="text" value={color} onChange={(e) => setColor(e.target.value)} maxLength={7} aria-label="Colour hex code" />
              </div>
            </label>
            <label className="mfield"><span>Tagline (shown on the login page)</span>
              <input type="text" value={tagline} maxLength={80} onChange={(e) => setTagline(e.target.value)} />
            </label>
            <div className="preview">
              <span>Preview</span>
              <span className="btn" style={{ background: valid ? color : "#999", color: valid ? readableTextOn(color) : "#fff" }}>Primary button</span>
            </div>
            {msg && <p className={msg.ok ? "form-ok" : "form-error"} role="status">{msg.text}</p>}
            <button className="btn btn-primary" disabled={!valid || busy}>{busy ? "Saving..." : "Save changes"}</button>
          </form>
        </section>
      </main>
    </AppLayout>
  );
}