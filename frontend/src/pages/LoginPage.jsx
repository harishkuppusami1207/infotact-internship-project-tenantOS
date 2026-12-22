import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBranding } from "../context/BrandingContext";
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
  const { tagline } = useBranding();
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
    <div className="login-page">
      {/* blue dots, top-left */}
      <svg className="login-dots" viewBox="0 0 170 130" aria-hidden="true">
        <circle cx="128" cy="4" r="7" fill="var(--primary, #2563eb)" />
        <circle cx="123" cy="32" r="7" fill="var(--primary, #2563eb)" />
        <circle cx="110" cy="58" r="7" fill="var(--primary, #2563eb)" />
        <circle cx="90" cy="78" r="7" fill="var(--primary, #2563eb)" />
        <circle cx="64" cy="91" r="7" fill="var(--primary, #2563eb)" />
        <circle cx="36" cy="95" r="6" fill="var(--primary, #2563eb)" />
      </svg>
      {/* teal ring, bottom-right */}
      <div className="login-ring" aria-hidden="true" />

      <div className="login-box">
        <Logo />
        <h1 className="login-title">Welcome Back</h1>
        {tagline && <p className="login-sub">{tagline}</p>}
        <p className="login-sub">Sign in with your {tenant.companyName} email and password</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email" type="email" placeholder="example@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="pw-wrap">
              <input
                id="password" type={showPassword ? "text" : "password"}
                value={password} onChange={(e) => setPassword(e.target.value)} required
              />
              <button
                type="button" className="pw-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <Icon name={showPassword ? "eye" : "eyeOff"} size={16} />
              </button>
            </div>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-btn" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Not built yet: shown to match the design */}
        <div className="login-links">
          <a title="Not available yet" onClick={(e) => e.preventDefault()}>Forgot password?</a>
          <span>Don't have an account? <a title="Not available yet" onClick={(e) => e.preventDefault()}>Get Access</a></span>
        </div>

        {/* Shown only while developing, never in a production build */}
        {import.meta.env.DEV && (
          <div className="demo-box">
            <strong>Temporary demo accounts</strong>
            <div>admin@{sub}.com (Admin)</div>
            <div>manager@{sub}.com (Manager)</div>
            <div>viewer@{sub}.com (Viewer)</div>
            <div>Password: Password@123</div>
          </div>
        )}
      </div>
    </div>
  );
}
