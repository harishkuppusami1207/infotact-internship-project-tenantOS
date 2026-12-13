export default function Logo({ size = 22 }) {
  return (
    <span className="logo">
      <span className="logo-mark" style={{ width: size, height: size, fontSize: size * 0.6 }}>T</span>
      <span className="logo-text">TenantOS</span>
    </span>
  );
}
