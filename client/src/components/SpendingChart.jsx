import { useCategoryBreakdown } from '../hooks/useExpenses';
import { getCategoryMeta } from '../utils/categories';

function DonutChart({ data, total }) {
  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div style={{ position: 'relative', width: 180, height: 180, margin: '0 auto' }}>
      <svg width="180" height="180" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r={R} fill="none" stroke="var(--surface)" strokeWidth="22" />
        {data.map((d, i) => {
          const len = (d.value / total) * C;
          const dasharray = `${len} ${C - len}`;
          const dashoffset = -offset;
          offset += len;
          return (
            <circle key={i}
              cx="100" cy="100" r={R} fill="none"
              stroke={d.color} strokeWidth="22"
              strokeDasharray={dasharray}
              strokeDashoffset={dashoffset}
              strokeLinecap="butt"
              transform="rotate(-90 100 100)"
              style={{ transition: 'stroke-dasharray 300ms' }}
            />
          );
        })}
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
      }}>
        <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em', fontVariantNumeric: 'tabular-nums', color: 'var(--heading)' }}>
          ${total.toFixed(0)}
        </div>
        <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>
          Total
        </div>
      </div>
    </div>
  );
}

export default function SpendingChart({ groupId }) {
  const { data: breakdown, isLoading } = useCategoryBreakdown(groupId);

  if (isLoading) return <p className="section-sub" style={{ padding: '12px 0' }}>Loading chart...</p>;
  if (!breakdown || breakdown.length === 0) return <p className="section-sub" style={{ padding: '12px 0' }}>No expenses yet.</p>;

  const data = breakdown.map((b) => ({
    name: getCategoryMeta(b.category).label,
    value: b.total,
    color: getCategoryMeta(b.category).color,
  }));
  const total = breakdown.reduce((s, b) => s + b.total, 0);

  return (
    <>
      <DonutChart data={data} total={total} />
      <div className="legend">
        {data.map((d) => (
          <div className="legend-item" key={d.name}>
            <span className="swatch" style={{ background: d.color }} />
            <span className="name">{d.name}</span>
            <span className="pct">{Math.round((d.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </>
  );
}
