export default function ActivityItem({ item }) {
  const date = new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  if (item.type === 'expense') {
    const { title, amount, paidBy } = item.data;
    return (
      <div className="activity-item">
        <div className="a-icon indigo">＋</div>
        <div className="a-body">
          <p className="a-text">
            <strong>{paidBy.name}</strong> added <strong>{title}</strong>
            {' '}—{' '}
            <span style={{ color: 'var(--indigo)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              ${amount.toFixed(2)}
            </span>
          </p>
          <div className="a-time">{date}</div>
        </div>
      </div>
    );
  }

  if (item.type === 'settlement') {
    const { fromUser, toUser, amount } = item.data;
    return (
      <div className="activity-item">
        <div className="a-icon green">✓</div>
        <div className="a-body">
          <p className="a-text">
            <strong>{fromUser.name}</strong> paid <strong>{toUser.name}</strong>
            {' '}—{' '}
            <span style={{ color: 'var(--green)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              ${amount.toFixed(2)}
            </span>
          </p>
          <div className="a-time">{date}</div>
        </div>
      </div>
    );
  }

  if (item.type === 'member_joined') {
    const { user } = item.data;
    return (
      <div className="activity-item">
        <div className="a-icon gray">◌</div>
        <div className="a-body">
          <p className="a-text"><strong>{user.name}</strong> joined the group</p>
          <div className="a-time">{date}</div>
        </div>
      </div>
    );
  }

  return null;
}
