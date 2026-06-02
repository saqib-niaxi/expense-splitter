import { useState } from 'react';
import { getCategoryMeta } from '../utils/categories';

const AVATAR_COLORS = ['#4F46E5', '#0d9488', '#b45309', '#be185d', '#475569'];
const nameColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

export default function ExpenseCard({ expense }) {
  const category = getCategoryMeta(expense.category || 'OTHER');
  const [expanded, setExpanded] = useState(false);

  const splits = expense.splits ?? [];

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-card)', overflow: 'hidden', borderLeft: `3px solid ${category.color}` }}>
      {/* ── Main row ── */}
      <div className="expense-row" style={{ '--cat-color': category.color, border: 'none', borderRadius: 0, borderLeft: 'none' }}>
        <div className="expense-main">
          <div className="expense-title-row">
            <span className="expense-title">{expense.title}</span>
            <span className="badge">
              <span className="dot" />
              {category.label}
            </span>
          </div>
          {expense.note && <p className="expense-note">"{expense.note}"</p>}
          <span className="paid-by-chip">
            <span className="mini-avatar" style={{ background: nameColor(expense.paidBy.name) }}>
              {expense.paidBy.name?.[0]?.toUpperCase()}
            </span>
            Paid by {expense.paidBy.name}
          </span>
        </div>

        <div className="expense-amount-col">
          <span className="expense-amount">${expense.amount.toFixed(2)}</span>
          <span className="expense-date">
            {new Date(expense.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>

        <div className="expense-actions">
          {splits.length > 0 && (
            <button
              className="row-icon-btn"
              title={expanded ? 'Hide split' : 'Show split'}
              onClick={() => setExpanded(v => !v)}
            >
              <svg
                width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                style={{ transition: 'transform 150ms', transform: expanded ? 'rotate(180deg)' : 'none' }}
              >
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Split breakdown ── */}
      {expanded && splits.length > 0 && (
        <div style={{ borderTop: '1px dashed var(--border)', background: 'var(--surface)', padding: '12px 20px 14px' }}>
          <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Split breakdown
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {splits.map((s, i) => {
              const isPayer = s.user.id === expense.paidBy.id;
              const isLast = i === splits.length - 1;
              return (
                <div key={s.user.id} style={{ display: 'grid', gridTemplateColumns: '16px auto 1fr auto', gap: 10, alignItems: 'center', fontSize: 13 }}>
                  {/* Tree line */}
                  <span style={{ color: 'var(--muted-2)', fontFamily: 'monospace', fontSize: 14, lineHeight: 1 }}>
                    {isLast ? '└' : '├'}
                  </span>
                  {/* Mini avatar */}
                  <span className="mini-avatar" style={{ background: nameColor(s.user.name), width: 20, height: 20, fontSize: 9 }}>
                    {s.user.name?.[0]?.toUpperCase()}
                  </span>
                  {/* Name + label */}
                  <span style={{ color: 'var(--heading)' }}>
                    <strong>{s.user.name}</strong>
                    {isPayer
                      ? <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--muted)', background: 'var(--indigo-50)', color: 'var(--indigo)', padding: '1px 7px', borderRadius: 999, fontWeight: 500 }}>payer</span>
                      : <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--muted)' }}>owes {expense.paidBy.name}</span>
                    }
                  </span>
                  {/* Amount */}
                  <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: isPayer ? 'var(--muted)' : 'var(--red)', textAlign: 'right' }}>
                    ${s.amountOwed.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
          {/* Total check */}
          <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)' }}>
            <span>Total paid by {expense.paidBy.name}</span>
            <span style={{ fontWeight: 600, color: 'var(--heading)' }}>${expense.amount.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
