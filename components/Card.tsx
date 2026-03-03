export function Card({
  title,
  value,
  tone = 'default',
  subtitle
}: {
  title: string;
  value: string | number;
  tone?: 'default' | 'good' | 'warn';
  subtitle?: string;
}) {
  return (
    <article className={`metric-card ${tone}`}>
      <p>{title}</p>
      <h3>{value}</h3>
      {subtitle ? <small className="muted">{subtitle}</small> : null}
    </article>
  );
}
