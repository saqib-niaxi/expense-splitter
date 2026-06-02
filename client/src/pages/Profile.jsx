import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import api from '../api/index';
import toast from 'react-hot-toast';

const AVATAR_COLORS = ['#4F46E5', '#0d9488', '#b45309', '#be185d', '#475569'];
const nameColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

export default function Profile() {
  const { data: user } = useAuth();
  const qc = useQueryClient();

  const [nameForm, setNameForm] = useState({ name: '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loadingName, setLoadingName] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);

  const handleNameUpdate = async (e) => {
    e.preventDefault();
    setLoadingName(true);
    try {
      await api.put('/auth/profile', { name: nameForm.name });
      qc.invalidateQueries(['me']);
      toast.success('Name updated!');
      setNameForm({ name: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update name');
    } finally {
      setLoadingName(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) return toast.error('Passwords do not match');
    if (passForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setLoadingPass(true);
    try {
      await api.put('/auth/profile', { currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success('Password updated!');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setLoadingPass(false);
    }
  };

  const label = (text) => (
    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--heading)', marginBottom: 6 }}>{text}</label>
  );

  return (
    <main className="page-container" style={{ maxWidth: 560 }}>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--heading)' }}>Profile</h1>
      <p style={{ margin: '0 0 28px', color: 'var(--muted)', fontSize: 14 }}>Manage your account settings</p>

      {/* Identity card */}
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div className="avatar" style={{ width: 52, height: 52, fontSize: 20, background: nameColor(user?.name) }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 600, fontSize: 16, color: 'var(--heading)' }}>{user?.name}</p>
            <p style={{ margin: '2px 0', fontSize: 13, color: 'var(--muted)' }}>{user?.email}</p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--muted-2)' }}>
              Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
            </p>
          </div>
        </div>

        <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: 'var(--heading)' }}>Change name</p>
        <form onSubmit={handleNameUpdate} style={{ display: 'flex', gap: 10 }}>
          <input value={nameForm.name} onChange={(e) => setNameForm({ name: e.target.value })}
            placeholder={user?.name} className="field-input" style={{ flex: 1 }} />
          <button type="submit" disabled={loadingName || !nameForm.name.trim()} className="btn btn-indigo btn-sm">
            {loadingName ? 'Saving…' : 'Save'}
          </button>
        </form>
      </div>

      {/* Password card */}
      <div className="card" style={{ padding: 20 }}>
        <p style={{ margin: '0 0 16px', fontSize: 13, fontWeight: 600, color: 'var(--heading)' }}>Change password</p>
        <form onSubmit={handlePasswordUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[['currentPassword', 'Current password'], ['newPassword', 'New password'], ['confirmPassword', 'Confirm new password']].map(([field, lbl]) => (
            <div key={field}>
              {label(lbl)}
              <input type="password" value={passForm[field]}
                onChange={(e) => setPassForm({ ...passForm, [field]: e.target.value })}
                className="field-input" />
            </div>
          ))}
          <button type="submit" disabled={loadingPass} className="btn btn-indigo" style={{ justifyContent: 'center', marginTop: 4 }}>
            {loadingPass ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>
    </main>
  );
}
