export default function LandingPage() {
  const port = window.location.port;
  return (
    <div className="card">
      <h1>TenantOS</h1>
      <p>No company selected. Open your company's address:</p>
      <ul>
        <li><a href={`http://abc.localhost:${port}`}>abc.localhost:{port}</a> (ABC Technologies)</li>
        <li><a href={`http://xyz.localhost:${port}`}>xyz.localhost:{port}</a> (XYZ Technologies)</li>
      </ul>
    </div>
  );
}
