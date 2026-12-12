import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import "../styles/login.css";

const ERROR_TEXT = {
  INVALID_CREDENTIALS: "Invalid email or password.",
  INVALID_INPUT: "Please enter your email and password.",
  NETWORK_ERROR: "Cannot reach the server. Is the backend running?",
};

export default function LoginPage({ tenant }) {
  const { user, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(ERROR_TEXT[err.code] || err.message || "Login failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const sub = tenant.subdomain;

  return (
    <main className="login-page">
      <div className="login-backdrop-glow" aria-hidden="true" />
      <svg className="login-dots" viewBox="0 0 190 160" aria-hidden="true">
        <circle cx="158" cy="8" r="7" />
        <circle cx="151" cy="39" r="7" />
        <circle cx="134" cy="68" r="7" />
        <circle cx="108" cy="91" r="7" />
        <circle cx="77" cy="105" r="7" />
        <circle cx="45" cy="107" r="6" />
        <circle cx="17" cy="96" r="5" />
      </svg>
      <div className="login-ring" aria-hidden="true" />
      <div className="login-ring login-ring-small" aria-hidden="true" />

      <section className="login-shell" aria-labelledby="login-title">
        <div className="login-brand">
          <div className="infotact-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="infotact-wordmark">
            <span className="infotact-name">INFOTACT</span>
            <span className="infotact-subname">SOLUTIONS</span>
          </div>
        </div>

        <div className="login-divider"><span>POWERED BY</span></div>
        <div className="product-brand"><Logo size={27} /></div>

        <div className="login-heading">
          <p className="login-eyebrow">YOUR WORKSPACE AWAITS</p>
          <h1 id="login-title" className="login-title">Welcome back<span>.</span></h1>
          <p className="login-sub">Sign in to continue to your {tenant.companyName} workspace.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <div className="input-wrap">
              <Icon name="mail" size={17} />
              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
                autoFocus
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="input-wrap pw-wrap">
              <Icon name="lock" size={17} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="pw-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <Icon name={showPassword ? "eye" : "eyeOff"} size={17} />
              </button>
            </div>
          </div>

          <div className="login-options login-options-right">
            <a href="#forgot" onClick={(e) => e.preventDefault()}>Forgot password?</a>
          </div>

          {error && <p className="login-error" role="alert"><Icon name="alertCircle" size={16} />{error}</p>}

          <button type="submit" className="login-btn" disabled={submitting}>
            <span>{submitting ? "Signing in..." : "Sign in to workspace"}</span>
            {!submitting && <Icon name="arrowRight" size={17} />}
            {submitting && <span className="login-spinner" aria-hidden="true" />}
          </button>
        </form>

        <p className="login-access">New to the workspace? <a href="#access" onClick={(e) => e.preventDefault()}>Request access</a></p>

        <footer className="login-footer">
          <span>© {new Date().getFullYear()} Infotact Solutions</span>
          <span className="footer-secure"><Icon name="shieldCheck" size={14} /> Secure sign in</span>
        </footer>

        {import.meta.env.DEV && (
          <div className="demo-box">
            <strong>Temporary demo accounts</strong>
            <div>admin@{sub}.com (Admin)</div>
            <div>manager@{sub}.com (Manager)</div>
            <div>viewer@{sub}.com (Viewer)</div>
            <div>Password: Password@123</div>
          </div>
        )}
      </section>
    </main>
  );
}
