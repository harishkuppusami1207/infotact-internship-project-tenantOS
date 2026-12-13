const TITLES = {
  TENANT_NOT_FOUND: "Company not found",
  TENANT_INACTIVE: "Company account inactive",
  INVALID_SUBDOMAIN: "Invalid company address",
  NO_SUBDOMAIN: "No company selected",
  NETWORK_ERROR: "Server unreachable",
};

export default function TenantError({ error }) {
  return (
    <div className="card error">
      <h1>{TITLES[error.code] || "Something went wrong"}</h1>
      <p>{error.message}</p>
      <p className="small">Error code: {error.code}</p>
    </div>
  );
}
