import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGroup, useAddMember } from '../hooks/useGroups';
import { useExpenses } from '../hooks/useExpenses';
import { useGroupBalances } from '../hooks/useBalances';
import { useSettlements } from '../hooks/useSettlements';
import { useActivity } from '../hooks/useActivity';
import { useAuth } from '../hooks/useAuth';
import ExpenseCard from '../components/ExpenseCard';
import BalanceCard from '../components/BalanceCard';
import ActivityItem from '../components/ActivityItem';
import SpendingChart from '../components/SpendingChart';
import { CATEGORIES } from '../utils/categories';
import { exportExpensesToCsv } from '../utils/exportCsv';
import toast from 'react-hot-toast';

const AVATAR_COLORS = ['#4F46E5', '#0d9488', '#b45309', '#be185d', '#475569'];
const nameColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

export default function GroupDetail() {
  const { id } = useParams();
  const { data: group, isLoading } = useGroup(id);
  const { data: expenses } = useExpenses(id);
  const { data: balances } = useGroupBalances(id);
  const { data: settlements } = useSettlements(id);
  const { data: activity, isLoading: loadingActivity } = useActivity(id);
  const { data: me } = useAuth();
  const addMemberMutation = useAddMember(id);

  const [email, setEmail] = useState('');
  const [tab, setTab] = useState('expenses');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');

  const filteredExpenses = useMemo(() => {
    if (!expenses) return [];
    return expenses.filter((e) => {
      const q = search.toLowerCase();
      const matchSearch = !q || e.title.toLowerCase().includes(q) ||
        e.paidBy.name.toLowerCase().includes(q) ||
        (e.note && e.note.toLowerCase().includes(q));
      const matchCategory = filterCategory === 'ALL' || e.category === filterCategory;
      return matchSearch && matchCategory;
    });
  }, [expenses, search, filterCategory]);

  const transactions = balances?.transactions ?? [];
  const totalOwed = transactions.filter(t => t.to.id === me?.id).reduce((s, t) => s + t.amount, 0);
  const totalOwe  = transactions.filter(t => t.from.id === me?.id).reduce((s, t) => s + t.amount, 0);
  const net = totalOwed - totalOwe;

  const handleAddMember = (e) => {
    e.preventDefault();
    addMemberMutation.mutate({ email }, {
      onSuccess: () => { setEmail(''); toast.success('Member added!'); },
      onError: (err) => toast.error(err.response?.data?.message || 'Failed to add member'),
    });
  };

  if (isLoading) return <div className="empty-state" style={{ margin: 40 }}>Loading group...</div>;
  if (!group) return <div className="empty-state" style={{ margin: 40 }}>Group not found.</div>;

  return (
    <main className="page-container">
      {/* ── Group header ── */}
      <section className="group-header">
        <div className="group-title-block">
          <div className="crumbs">
            <Link to="/groups">Groups</Link>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            <span>{group.name}</span>
          </div>
          <h1 className="group-title">{group.name}</h1>
          <div className="group-meta">
            <div className="avatar-stack">
              {group.members.map((m) => (
                <div key={m.user.id} className="avatar" title={m.user.name} style={{ background: nameColor(m.user.name) }}>
                  {m.user.name?.[0]?.toUpperCase()}
                </div>
              ))}
            </div>
            <span className="members-count">{group.members.length} member{group.members.length !== 1 ? 's' : ''}</span>
          </div>
          <form onSubmit={handleAddMember} className="add-member-form">
            <input
              value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Add member by email…" type="email"
              className="add-member-input"
            />
            <button type="submit" className="btn btn-outline btn-sm" disabled={addMemberMutation.isPending}>
              Add
            </button>
          </form>
        </div>

        <div className="header-actions">
          <Link to={`/groups/${id}/add-expense`} className="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            Add expense
          </Link>
        </div>
      </section>

      {/* ── Tabs ── */}
      <div className="tabs" role="tablist">
        {['expenses', 'balances', 'activity'].map((t) => (
          <button
            key={t} role="tab" aria-selected={tab === t}
            className={`tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t === 'expenses' && expenses && (
              <span className="count">{expenses.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Expenses tab ── */}
      {tab === 'expenses' && (
        <div className="tab-body">
          <div className="expenses-toolbar">
            <div className="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>
              </svg>
              <input
                placeholder="Search expenses, notes, or who paid…"
                value={search} onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="filter-select" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="ALL">All categories</option>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            {expenses?.length > 0 && (
              <button className="btn btn-outline btn-sm" onClick={() => exportExpensesToCsv(expenses, group.name)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Export
              </button>
            )}
          </div>

          <div className="expenses-grid">
            <div>
              <div className="section-header">
                <h3 className="section-title">
                  {filterCategory === 'ALL' ? 'All expenses' : `${filterCategory} expenses`}
                  <span className="section-sub" style={{ marginLeft: 8, fontWeight: 400 }}>
                    {filteredExpenses.length} of {expenses?.length ?? 0}
                  </span>
                </h3>
              </div>
              <div className="expense-list">
                {filteredExpenses.length === 0 ? (
                  <div className="empty-state">
                    {expenses?.length === 0
                      ? <><p style={{ margin: '0 0 8px' }}>No expenses yet.</p><Link to={`/groups/${id}/add-expense`} style={{ color: 'var(--indigo)' }}>Add the first one</Link></>
                      : <p style={{ margin: 0 }}>No expenses match your search.</p>
                    }
                  </div>
                ) : (
                  filteredExpenses.map((e) => <ExpenseCard key={e.id} expense={e} groupId={id} />)
                )}
              </div>
            </div>

            {expenses && expenses.length > 0 && (
              <aside className="card chart-card">
                <div className="section-header" style={{ marginBottom: 8 }}>
                  <h3 className="section-title">Spending</h3>
                </div>
                <SpendingChart groupId={id} />
              </aside>
            )}
          </div>
        </div>
      )}

      {/* ── Balances tab ── */}
      {tab === 'balances' && (
        <div className="tab-body">
          <div className="balances-summary">
            <div className="stat green">
              <div className="k">You're owed</div>
              <div className="v">${totalOwed.toFixed(2)}</div>
            </div>
            <div className="stat red">
              <div className="k">You owe</div>
              <div className="v">${totalOwe.toFixed(2)}</div>
            </div>
            <div className="stat" style={{ '--net-color': net >= 0 ? 'var(--green)' : 'var(--red)' }}>
              <div className="k">Net</div>
              <div className="v" style={{ color: net >= 0 ? 'var(--green)' : 'var(--red)' }}>
                {net >= 0 ? '+' : '−'}${Math.abs(net).toFixed(2)}
              </div>
            </div>
          </div>

          {transactions.length === 0 ? (
            <div className="empty-state" style={{ background: 'var(--green-50)', borderColor: '#bbf7d0', color: 'var(--green)' }}>
              All settled up! 🎉
            </div>
          ) : (
            <div>
              {transactions.map((t, i) => (
                <BalanceCard key={i} transaction={t} groupId={id} meId={me?.id} />
              ))}
            </div>
          )}

          <div className="history">
            <h3 className="section-title" style={{ marginBottom: 8 }}>Payment history</h3>
            {!settlements || settlements.length === 0 ? (
              <p className="section-sub" style={{ padding: '12px 0' }}>No payments recorded yet.</p>
            ) : (
              settlements.map((s) => (
                <div className="history-row" key={s.id}>
                  <span className="check-circle">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  <span>
                    <strong>{s.fromUser.name}</strong> paid <strong>{s.toUser.name}</strong>{' '}
                    <span className="history-amt">${s.amount.toFixed(2)}</span>
                  </span>
                  <span className="history-date">
                    {new Date(s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── Activity tab ── */}
      {tab === 'activity' && (
        <div className="tab-body">
          {loadingActivity ? (
            <div className="empty-state">Loading activity...</div>
          ) : !activity || activity.length === 0 ? (
            <div className="empty-state">No activity yet.</div>
          ) : (
            <div className="timeline">
              {activity.map((item) => <ActivityItem key={item.id} item={item} />)}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
