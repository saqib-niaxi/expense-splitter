import { Link } from 'react-router-dom';
import { useDashboard } from '../hooks/useBalances';
import { useGroups } from '../hooks/useGroups';
import { useAuth } from '../hooks/useAuth';

const AVATAR_COLORS = ['#4F46E5', '#0d9488', '#b45309', '#be185d', '#475569'];
const nameColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

export default function Dashboard() {
  const { data: user } = useAuth();
  const { data: dashboard, isLoading: loadingDash } = useDashboard();
  const { data: groups, isLoading: loadingGroups } = useGroups();

  const net = (dashboard?.netBalance ?? 0);

  return (
    <main className="page-container" style={{ maxWidth: 780 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--heading)' }}>
          Hello, {user?.name}
        </h1>
        <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Here's your expense overview</p>
      </div>

      {loadingDash ? (
        <div className="empty-state" style={{ marginBottom: 24 }}>Loading balances…</div>
      ) : (
        <div className="balances-summary" style={{ marginBottom: 32 }}>
          <div className="stat green">
            <div className="k">You're owed</div>
            <div className="v">${(dashboard?.totalOwed ?? 0).toFixed(2)}</div>
          </div>
          <div className="stat red">
            <div className="k">You owe</div>
            <div className="v">${(dashboard?.totalOwing ?? 0).toFixed(2)}</div>
          </div>
          <div className="stat">
            <div className="k">Net balance</div>
            <div className="v" style={{ color: net >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {net >= 0 ? '+' : '−'}${Math.abs(net).toFixed(2)}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--heading)' }}>Your groups</h2>
        <Link to="/groups" style={{ fontSize: 13, color: 'var(--indigo)', fontWeight: 500, textDecoration: 'none' }}>View all</Link>
      </div>

      {loadingGroups ? (
        <div className="empty-state">Loading groups…</div>
      ) : groups?.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: '0 0 12px' }}>No groups yet.</p>
          <Link to="/groups" className="btn btn-indigo btn-sm">Create a group</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {groups?.slice(0, 5).map((g) => (
            <Link key={g.id} to={`/groups/${g.id}`} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', transition: 'box-shadow 120ms' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = ''}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: nameColor(g.name), display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
                {g.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: 'var(--heading)' }}>{g.name}</p>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                  {g.members.length} member{g.members.length !== 1 ? 's' : ''} · {g._count.expenses} expense{g._count.expenses !== 1 ? 's' : ''}
                </p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
