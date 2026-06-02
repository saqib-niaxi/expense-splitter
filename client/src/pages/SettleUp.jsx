import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGroup } from '../hooks/useGroups';
import { useGroupBalances } from '../hooks/useBalances';
import { useAuth } from '../hooks/useAuth';
import { createSettlement } from '../api/settlements';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function SettleUp() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: group } = useGroup(id);
  const { data: balances } = useGroupBalances(id);
  const { data: me } = useAuth();
  const qc = useQueryClient();

  const [form, setForm] = useState({ toUserId: '', amount: '' });
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const others = group?.members.filter((m) => m.user.id !== me?.id) || [];
  const toUser = others.find((m) => m.user.id === form.toUserId)?.user;

  const handleReview = (e) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) return toast.error('Enter a valid amount');
    if (!form.toUserId) return toast.error('Select who you are paying');
    setConfirming(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await createSettlement({ groupId: id, toUserId: form.toUserId, amount: parseFloat(form.amount) });
      qc.invalidateQueries(['balances', id]);
      qc.invalidateQueries(['settlements', id]);
      qc.invalidateQueries(['activity', id]);
      qc.invalidateQueries(['dashboard']);
      toast.success('Payment recorded!');
      navigate(`/groups/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  if (confirming) {
    return (
      <div className="max-w-lg mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Confirm Payment</h1>
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center space-y-4">
          <div className="text-5xl">💸</div>
          <p className="text-lg text-gray-700">
            You are paying <span className="font-bold text-gray-900">{toUser?.name}</span>
          </p>
          <p className="text-4xl font-bold text-green-600">${parseFloat(form.amount).toFixed(2)}</p>
          <p className="text-sm text-gray-400">in group <span className="font-medium">{group?.name}</span></p>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setConfirming(false)} className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm hover:bg-gray-50">
              Go Back
            </button>
            <button onClick={handleConfirm} disabled={loading} className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50">
              {loading ? 'Recording...' : 'Confirm Payment'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Settle Up</h1>
      <p className="text-gray-500 text-sm mb-6">Group: {group?.name}</p>

      {balances?.transactions?.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <p className="text-sm font-medium text-amber-800 mb-2">Outstanding balances:</p>
          {balances.transactions.map((t, i) => (
            <p key={i} className="text-sm text-amber-700">
              {t.from.name} owes {t.to.name} <strong>${t.amount.toFixed(2)}</strong>
            </p>
          ))}
        </div>
      )}

      <form onSubmit={handleReview} className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Paying</label>
          <select
            required value={form.toUserId}
            onChange={(e) => setForm({ ...form, toUserId: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Select who you're paying</option>
            {others.map((m) => <option key={m.user.id} value={m.user.id}>{m.user.name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
          <input
            required type="number" min="0.01" step="0.01"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="0.00"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm hover:bg-green-700">
            Review Payment
          </button>
        </div>
      </form>
    </div>
  );
}
