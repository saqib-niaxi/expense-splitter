import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGroups, useCreateGroup, useDeleteGroup } from '../hooks/useGroups';
import toast from 'react-hot-toast';

const AVATAR_COLORS = ['#4F46E5', '#0d9488', '#b45309', '#be185d', '#475569'];
const nameColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

export default function Groups() {
  const { data: groups, isLoading } = useGroups();
  const createMutation = useCreateGroup();
  const deleteMutation = useDeleteGroup();
  const [newName, setNewName] = useState('');
  const [showForm, setShowForm] = useState(false);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createMutation.mutate({ name: newName }, {
      onSuccess: () => { setNewName(''); setShowForm(false); toast.success('Group created!'); },
      onError: () => toast.error('Failed to create group'),
    });
  };

  const handleDelete = (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success('Group deleted'),
      onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete'),
    });
  };

  return (
    <main className="page-container" style={{ maxWidth: 780 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--heading)' }}>Groups</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Manage your shared expense groups</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
          New group
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12 }}>
          <input
            autoFocus value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Group name (e.g. Roommates, Trip to Paris)"
            className="field-input" style={{ flex: 1 }}
          />
          <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline btn-sm">Cancel</button>
          <button type="submit" disabled={createMutation.isPending} className="btn btn-indigo btn-sm">
            {createMutation.isPending ? 'Creating…' : 'Create'}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="empty-state">Loading groups…</div>
      ) : groups?.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: '0 0 12px' }}>No groups yet.</p>
          <button onClick={() => setShowForm(true)} className="btn btn-indigo btn-sm">Create your first group</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {groups?.map((g) => (
            <div key={g.id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, transition: 'box-shadow 120ms' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = ''}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: nameColor(g.name), display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
                {g.name?.[0]?.toUpperCase()}
              </div>
              <Link to={`/groups/${g.id}`} style={{ flex: 1, textDecoration: 'none' }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 15, color: 'var(--heading)' }}>{g.name}</p>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  {g.members.length} member{g.members.length !== 1 ? 's' : ''} · {g._count.expenses} expense{g._count.expenses !== 1 ? 's' : ''}
                </p>
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Link to={`/groups/${g.id}`} className="btn btn-indigo-outline btn-sm">Open</Link>
                <button onClick={() => handleDelete(g.id, g.name)} className="btn btn-danger btn-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
