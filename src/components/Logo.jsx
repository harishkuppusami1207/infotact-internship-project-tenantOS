export default function Logo({ size = 22, brand = "TenantOS" }) {
  const isInfotact = brand === "Infotact Solutions";
  return (
    <span className={`logo ${isInfotact ? "logo-infotact" : ""}`}>
      <span className="logo-mark" style={{ width: size, height: size, fontSize: size * 0.6 }}>{isInfotact ? "I" : "T"}</span>
      <span className="logo-text">{brand}</span>
    </span>
  );
}
