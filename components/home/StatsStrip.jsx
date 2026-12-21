// The numbers under the bio, as one line of text.
export default function StatsStrip({ stats, className = "" }) {
  if (!stats?.length) return null;
  return (
    <p className={`stats ${className}`.trim()}>
      {stats.map((stat, i) => (
        <span key={stat.label}>
          {i > 0 && <span className="stats__sep" aria-hidden="true"> · </span>}
          <b>{stat.value}</b> {stat.label}
        </span>
      ))}
    </p>
  );
}
