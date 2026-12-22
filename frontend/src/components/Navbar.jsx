import { useTenant } from "../context/TenantContext";

function Navbar() {
  const { branding, loading, error } = useTenant();

  if (loading) {
    return <p>Loading company branding...</p>;
  }

  if (error || !branding) {
    return <p>{error || "Branding unavailable"}</p>;
  }

  return (
    <nav className="navbar">
      <img
        className="company-logo"
        src={branding.logo}
        alt={branding.companyName}
      />

      <h2 className="primary-heading">
        {branding.companyName}
      </h2>
    </nav>
  );
}

export default Navbar;