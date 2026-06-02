import { Link } from 'react-router-dom';

const AVATAR_COLORS = ['#4F46E5', '#0d9488', '#b45309', '#be185d', '#475569'];
const nameColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

function SmallAvatar({ name }) {
  return (
    <div className="avatar" style={{ background: nameColor(name), width: 32, height: 32, fontSize: 13 }}>
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

export default function BalanceCard({ transaction, groupId, meId }) {
  const youOwe = transaction.from.id === meId;
  const youAreOwed = transaction.to.id === meId;

  return (
    <div className="balance-row">
      <div className="pair">
        <SmallAvatar name={transaction.from.name} />
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
        </svg>
        <SmallAvatar name={transaction.to.name} />
      </div>

      <div className="balance-text">
        <strong>{transaction.from.name}</strong> owes <strong>{transaction.to.name}</strong>{' '}
        <span className={youOwe ? 'amt-red' : 'amt-green'}>${transaction.amount.toFixed(2)}</span>
      </div>

      {(youOwe || youAreOwed) && (
        <span className="badge" style={{
          background: youOwe ? 'var(--red-50)' : 'var(--green-50)',
          color: youOwe ? 'var(--red)' : 'var(--green)',
          borderColor: 'transparent',
        }}>
          {youOwe ? 'You owe' : 'Owed to you'}
        </span>
      )}

      {youOwe && (
        <Link to={`/groups/${groupId}/settle`} className="btn btn-indigo-outline btn-sm">
          Settle up
        </Link>
      )}
    </div>
  );
}
