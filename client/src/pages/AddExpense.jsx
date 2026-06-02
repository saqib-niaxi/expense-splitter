import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGroup } from '../hooks/useGroups';
import { useCreateExpense } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import SplitForm from '../components/SplitForm';
import { CATEGORIES } from '../utils/categories';
import toast from 'react-hot-toast';

export default function AddExpense() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: group } = useGroup(id);
  const { data: me } = useAuth();
  const createMutation = useCreateExpense(id);

  const [form, setForm] = useState({ title: '', amount: '', paidById: '', category: 'OTHER', note: '' });
  const [splitType, setSplitType] = useState('EQUAL');
  const [splits, setSplits] = useState([]);

  const handleGroupLoad = () => {
    if (group && splits.length === 0) {
      setSplits(group.members.map((m) => ({ userId: m.user.id, amountOwed: 0 })));
      if (!form.paidById && me) setForm((f) => ({ ...f, paidById: me.id }));
    }
  };
  if (group && splits.length === 0) handleGroupLoad();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) return toast.error('Enter a valid amount');
    if (!form.paidById) return toast.error('Select who paid');

    const payload = {
      title: form.title,
      amount,
      paidById: form.paidById,
      category: form.category,
      note: form.note || undefined,
      splitType,
      ...(splitType === 'CUSTOM' && { splits }),
    };

    createMutation.mutate(payload, {
      onSuccess: () => { toast.success('Expense added!'); navigate(`/groups/${id}`); },
      onError: (err) => toast.error(err.response?.data?.message || 'Failed to add expense'),
    });
  };

  if (!group) return <div className="text-center py-16 text-gray-400">Loading...</div>;

  return (
    <main className="page-container" style={{ maxWidth: 560 }}>
      <div className="crumbs" style={{ marginBottom: 16 }}>
        <a href={`/groups/${id}`} onClick={e => { e.preventDefault(); navigate(`/groups/${id}`); }}>Groups</a>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        <span>{group.name}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        <span>Add expense</span>
      </div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--heading)' }}>Add Expense</h1>
      <p style={{ margin: '0 0 24px', color: 'var(--muted)', fontSize: 14 }}>Group: {group.name}</p>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--heading)', marginBottom: 6 }}>Description</label>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Dinner, Groceries, Rent…" className="field-input" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--heading)', marginBottom: 6 }}>Amount ($)</label>
            <input required type="number" min="0.01" step="0.01" value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00" className="field-input" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--heading)', marginBottom: 6 }}>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="filter-select" style={{ width: '100%' }}>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--heading)', marginBottom: 6 }}>Paid by</label>
          <select value={form.paidById} onChange={(e) => setForm({ ...form, paidById: e.target.value })} className="filter-select" style={{ width: '100%' }}>
            <option value="">Select person</option>
            {group.members.map((m) => (
              <option key={m.user.id} value={m.user.id}>{m.user.name}{m.user.id === me?.id ? ' (you)' : ''}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--heading)', marginBottom: 6 }}>
            Note <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(optional)</span>
          </label>
          <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="Add a note or memo…" rows={2} className="field-textarea" />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--heading)', marginBottom: 12 }}>Split</label>
          <SplitForm splitType={splitType} setSplitType={setSplitType}
            members={group.members} splits={splits} setSplits={setSplits}
            totalAmount={parseFloat(form.amount) || 0} />
        </div>

        <div style={{ display: 'flex', gap: 12, paddingTop: 4 }}>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
          <button type="submit" disabled={createMutation.isPending} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
            {createMutation.isPending ? 'Adding…' : 'Add Expense'}
          </button>
        </div>
      </form>
    </main>
  );
}
