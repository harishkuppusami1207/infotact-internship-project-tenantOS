// Orange bar chart: one bar per project, height = progress %.
export default function ProjectBarChart({ projects }) {
  return (
    <div className="vbars">
      {projects.map((p) => (
        <div className="vbar-col" key={p.id}>
          <div className="vbar-track">
            <div className="vbar" style={{ height: `${Math.max(p.progress, 3)}%` }}>
              <span className="vbar-val">{p.progress}%</span>
            </div>
          </div>
          <span className="vbar-label" title={p.name}>{p.name}</span>
        </div>
      ))}
    </div>
  );
}
