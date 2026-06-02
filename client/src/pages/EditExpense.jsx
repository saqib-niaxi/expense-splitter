import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGroup } from '../hooks/useGroups';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { updateExpense } from '../api/expenses';
import { useQueryClient } from '@tanstack/react-query';
import SplitForm from '../components/SplitForm';
import { CATEGORIES } from '../utils/categories';
import toast from 'react-hot-toast';

export default function EditExpense() {
  const { id, expenseId } = useParams();
  const navigate = useNavigate();
  const { data: group } = useGroup(id);
  const { data: expenses } = useExpenses(id);
  const { data: me } = useAuth();
  const qc = useQueryClient();

  const expense = expenses?.find((e) => e.id === expenseId);

  const [form, setForm] = useState(null);
  const [splitType, setSplitType] = useState('EQUAL');
  const [splits, setSplits] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expense && group && !form) {
      setForm({
        title: expense.title,
        amount: String(expense.amount),
        paidById: expense.paidById,
        category: expense.category || 'OTHER',
        note: expense.note || '',
      });
      setSplitType(expense.splitType);
      setSplits(expense.splits.map((s) => ({ userId: s.userId, amountOwed: s.amountOwed })));
    }
  }, [expense, group]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) return toast.error('Enter a valid amount');

    setLoading(true);
    try {
      await updateExpense(id, expenseId, {
        title: form.title,
        amount,
        paidById: form.paidById,
        category: form.category,
        note: form.note || undefined,
        splitType,
        ...(splitType === 'CUSTOM' && { splits }),
      });
      qc.invalidateQueries(['expenses', id]);
      qc.invalidateQueries(['balances', id]);
      qc.invalidateQueries(['breakdown', id]);
      qc.invalidateQueries(['activity', id]);
      toast.success('Expense updated!');
      navigate(`/groups/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  if (!group || !form) return <div className="text-center py-16 text-gray-400">Loading...</div>;

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Edit Expense</h1>
      <p className="text-gray-500 text-sm mb-6">Group: {group.name}</p>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <input
            required value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
            <input
              required type="number" min="0.01" step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Paid by</label>
          <select
            value={form.paidById}
            onChange={(e) => setForm({ ...form, paidById: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {group.members.map((m) => (
              <option key={m.user.id} value={m.user.id}>{m.user.name}{m.user.id === me?.id ? ' (you)' : ''}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Note <span className="text-gray-400 font-normal">(optional)</span></label>
          <textarea
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="Add a note or memo..."
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Split</label>
          <SplitForm
            splitType={splitType} setSplitType={setSplitType}
            members={group.members} splits={splits} setSplits={setSplits}
            totalAmount={parseFloat(form.amount) || 0}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
