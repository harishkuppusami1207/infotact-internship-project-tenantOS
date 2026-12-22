import { useBranding } from "../context/BrandingContext";

export default function Logo({ size = 22 }) {
  const { logoUrl, companyName } = useBranding();
  return (
    <span className="logo">
      {logoUrl ? (
        <img src={logoUrl} alt={`${companyName} logo`} width={size} height={size} />
      ) : (
        <span className="logo-mark" style={{ width: size, height: size, fontSize: size * 0.6 }}>T</span>
      )}
      <span className="logo-text">{companyName}</span>
    </span>
  );
}
