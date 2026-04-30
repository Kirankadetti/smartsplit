import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { groupsAPI, expensesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CAT_EMOJI = { accommodation: '🏨', transport: '✈️', food: '🍔', utilities: '💡', entertainment: '🎬', shopping: '🛍️', other: '📦' };

export default function GroupDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [balances, setBalances] = useState({ balances: [], debts: [] });
  const [tab, setTab] = useState('expenses');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([groupsAPI.get(id), groupsAPI.getBalances(id)])
      .then(([gRes, bRes]) => { setGroup(gRes.data); setBalances(bRes.data); })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleDeleteExpense = async (expId) => {
    if (!window.confirm('Delete this expense?')) return;
    await expensesAPI.delete(expId);
    const res = await groupsAPI.get(id);
    setGroup(res.data);
    const bRes = await groupsAPI.getBalances(id);
    setBalances(bRes.data);
  };
  const handleDeleteGroup = async () => {
  if (!window.confirm("Delete this group?")) return;

  try {
    await groupsAPI.delete(id);
    navigate("/");
  } catch (err) {
    alert("Failed to delete group");
  }
};

  if (loading || !group) return <div className="layout"><Navbar /><div className="loading-screen"><div className="spinner" /></div></div>;

  return (
    <div className="layout">
      <Navbar />
      <main className="main">
        <Link to="/" className="back-link">← Back to groups</Link>
        <div className="group-detail-header">
  <div className="group-detail-title">
    <h1>{group.name}</h1>
    <p>
      {group.description} · {group.members?.length} members · ₹{(group.totalExpenses || 0).toLocaleString()} total
    </p>
  </div>

  <div style={{ display: "flex", gap: "10px" }}>
    <Link to={`/groups/${id}/add-expense`} className="btn btn-primary">
      + Add Expense
    </Link>

    <button 
      className="btn btn-danger"
      onClick={handleDeleteGroup}
    >
      🗑 Delete Group
    </button>
  </div>
</div>

        <div className="tabs">
          {['expenses', 'balances', 'members'].map(t => (
            <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === 'expenses' && (
          <div className="expense-list">
            {(!group.expenses || group.expenses.length === 0) ? (
              <div className="empty">
                <div className="empty-icon">💸</div>
                <h3>No expenses yet</h3>
                <p>Add the first expense to get started</p>
              </div>
            ) : (
              group.expenses.map(exp => (
                <div key={exp.id} className="expense-item">
                  <div className="expense-cat">{CAT_EMOJI[exp.category] || '📦'}</div>
                  <div className="expense-info">
                    <div className="expense-desc">{exp.description}</div>
                    <div className="expense-sub">Paid by {exp.paidBy === user.id ? 'you' : exp.paidByName} · {new Date(exp.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                  </div>
                  <div className="expense-amount">
                    <div className="amount">₹{exp.amount.toLocaleString()}</div>
                    <div className="split">{exp.splitType} split</div>
                  </div>
                  {exp.paidBy === user.id && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteExpense(exp.id)}>🗑</button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'balances' && (
          <div>
            <div className="balance-list">
              {balances.balances.map(b => (
                <div key={b.userId} className="balance-item">
                  <div className="balance-user">
                    <div className="avatar lg">{b.avatar}</div>
                    <div>
                      <div style={{ fontWeight: 500 }}>{b.name}{b.userId === user.id ? ' (you)' : ''}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{b.netBalance >= 0 ? 'is owed' : 'owes'}</div>
                    </div>
                  </div>
                  <div className={`balance-amount ${b.netBalance >= 0 ? 'pos' : 'neg'}`}>
                    {b.netBalance >= 0 ? '+' : ''}₹{Math.abs(b.netBalance).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
            {balances.debts.length > 0 && (
              <div>
                <h3 style={{ marginTop: 24, marginBottom: 12, fontSize: 16 }}>Suggested Settlements</h3>
                <div className="debt-list">
                  {balances.debts.map((d, i) => (
                    <div key={i} className="debt-item">
                      <div className="avatar" style={{ background: 'var(--danger)', color: '#fff' }}>{d.fromName?.[0]}</div>
                      <span><strong>{d.fromName}</strong> pays <strong>{d.toName}</strong></span>
                      <span style={{ marginLeft: 'auto', color: 'var(--danger)', fontFamily: 'Playfair Display', fontSize: 16 }}>₹{d.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'members' && (
          <div className="members-list">
            {group.members?.map(m => (
              <div key={m.id} className="member-item">
                <div className="avatar lg">{m.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div className="member-name">{m.name}</div>
                  <div className="member-email">{m.email}</div>
                </div>
                {m.id === group.createdBy && <span className="badge">Admin</span>}
                {m.id === user.id && <span className="badge" style={{ background: 'rgba(52,211,153,0.1)', color: 'var(--success)', borderColor: 'rgba(52,211,153,0.2)' }}>You</span>}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
