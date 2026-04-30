import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { groupsAPI, expensesAPI } from '../services/api';

export default function AddExpense() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('other');
  const [splitType, setSplitType] = useState('equal');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    groupsAPI.get(id).then(res => setGroup(res.data)).catch(() => navigate('/'));
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description || !amount) { setError('Description and amount are required'); return; }
    setLoading(true); setError('');
    try {
      await expensesAPI.create({ groupId: id, description, amount: parseFloat(amount), category, splitType, date });
      navigate(`/groups/${id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add expense');
      setLoading(false);
    }
  };

  if (!group) return <div className="layout"><Navbar /><div className="loading-screen"><div className="spinner" /></div></div>;

  const perPerson = amount && group.members ? (parseFloat(amount) / group.members.length).toFixed(2) : null;

  return (
    <div className="layout">
      <Navbar />
      <main className="main">
        <Link to={`/groups/${id}`} className="back-link">← Back to {group.name}</Link>
        <div className="form-page">
          <h1>Add Expense</h1>
          <p>Recording expense for <strong>{group.name}</strong></p>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label">Description</label>
              <input className="input" value={description} onChange={e => setDescription(e.target.value)} placeholder="What's this expense for?" required />
            </div>
            <div className="form-group">
              <label className="label">Amount (₹)</label>
              <input className="input" type="number" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" required />
              {perPerson && splitType === 'equal' && (
                <div style={{ marginTop: 6, fontSize: 13, color: 'var(--amber)' }}>
                  ₹{perPerson} per person ({group.members.length} members)
                </div>
              )}
            </div>
            <div className="form-group">
              <label className="label">Category</label>
              <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="accommodation">🏨 Accommodation</option>
                <option value="transport">✈️ Transport</option>
                <option value="food">🍔 Food & Drinks</option>
                <option value="utilities">💡 Utilities</option>
                <option value="entertainment">🎬 Entertainment</option>
                <option value="shopping">🛍️ Shopping</option>
                <option value="other">📦 Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Split Type</label>
              <select className="input" value={splitType} onChange={e => setSplitType(e.target.value)}>
                <option value="equal">Equal split</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Date</label>
              <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Split among</label>
              <div className="selected-members" style={{ marginTop: 4 }}>
                {group.members?.map(m => (
                  <div key={m.id} className="member-tag">
                    <div className="avatar" style={{ width: 20, height: 20, fontSize: 9 }}>{m.avatar}</div>
                    {m.name}
                  </div>
                ))}
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Adding...' : 'Add Expense'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
