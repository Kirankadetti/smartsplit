import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { groupsAPI, authAPI } from '../services/api';

export default function CreateGroup() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('other');
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (q) => {
    setSearchQ(q);
    if (q.length < 2) { setSearchResults([]); return; }
    try {
      const res = await authAPI.searchUsers(q);
      setSearchResults(res.data.filter(u => !selectedMembers.find(m => m.id === u.id)));
    } catch { setSearchResults([]); }
  };

  const addMember = (user) => {
    setSelectedMembers([...selectedMembers, user]);
    setSearchQ(''); setSearchResults([]);
  };

  const removeMember = (id) => setSelectedMembers(selectedMembers.filter(m => m.id !== id));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Group name is required'); return; }
    setLoading(true); setError('');
    try {
      const res = await groupsAPI.create({ name, description, category, memberIds: selectedMembers.map(m => m.id) });
      navigate(`/groups/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create group');
      setLoading(false);
    }
  };

  return (
    <div className="layout">
      <Navbar />
      <main className="main">
        <Link to="/" className="back-link">← Back</Link>
        <div className="form-page">
          <h1>Create a Group</h1>
          <p>Gather your people and start splitting expenses</p>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label">Group Name</label>
              <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Goa Trip 2025" required />
            </div>
            <div className="form-group">
              <label className="label">Description</label>
              <input className="input" value={description} onChange={e => setDescription(e.target.value)} placeholder="What's this group for?" />
            </div>
            <div className="form-group">
              <label className="label">Category</label>
              <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="trip">✈️ Trip</option>
                <option value="home">🏠 Home</option>
                <option value="food">🍔 Food</option>
                <option value="event">🎉 Event</option>
                <option value="work">💼 Work</option>
                <option value="other">📦 Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Add Members</label>
              <input className="input" value={searchQ} onChange={e => handleSearch(e.target.value)} placeholder="Search by name or email..." />
              {searchResults.length > 0 && (
                <div className="user-search-results">
                  {searchResults.map(u => (
                    <div key={u.id} className="user-result" onClick={() => addMember(u)}>
                      <div className="avatar">{u.avatar}</div>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{u.email}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {selectedMembers.length > 0 && (
                <div className="selected-members">
                  {selectedMembers.map(m => (
                    <div key={m.id} className="member-tag">
                      <div className="avatar" style={{ width: 20, height: 20, fontSize: 9 }}>{m.avatar}</div>
                      {m.name}
                      <button type="button" onClick={() => removeMember(m.id)}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Creating...' : 'Create Group'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
