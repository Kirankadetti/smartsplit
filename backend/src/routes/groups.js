const express = require('express');
const router = express.Router();
const { db, uuidv4 } = require('../database');
const { authMiddleware } = require('../middleware/auth');

// GET /api/groups - get all groups for current user
router.get('/', authMiddleware, (req, res) => {
  const memberGroupIds = db.groupMembers.filter(m => m.userId === req.user.id).map(m => m.groupId);
  const groups = db.groups.filter(g => memberGroupIds.includes(g.id)).map(g => {
    const members = db.groupMembers.filter(m => m.groupId === g.id).map(m => {
      const user = db.users.find(u => u.id === m.userId);
      const { password: _, ...u } = user;
      return u;
    });
    const expenses = db.expenses.filter(e => e.groupId === g.id);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    return { ...g, members, totalExpenses, expenseCount: expenses.length };
  });
  res.json(groups);
});

// POST /api/groups - create group
router.post('/', authMiddleware, (req, res) => {
  const { name, description, category, memberIds = [] } = req.body;
  if (!name) return res.status(400).json({ error: 'Group name is required' });

  const group = { id: uuidv4(), name, description: description || '', category: category || 'other', createdBy: req.user.id, createdAt: new Date().toISOString() };
  db.groups.push(group);

  // Always add creator
  const allMemberIds = [req.user.id, ...memberIds.filter(id => id !== req.user.id)];
  allMemberIds.forEach(userId => {
    if (db.users.find(u => u.id === userId)) {
      db.groupMembers.push({ id: uuidv4(), groupId: group.id, userId, joinedAt: new Date().toISOString() });
    }
  });

  const members = db.groupMembers.filter(m => m.groupId === group.id).map(m => {
    const user = db.users.find(u => u.id === m.userId);
    const { password: _, ...u } = user;
    return u;
  });

  res.status(201).json({ ...group, members, totalExpenses: 0, expenseCount: 0 });
});

// GET /api/groups/:id
router.get('/:id', authMiddleware, (req, res) => {
  const group = db.groups.find(g => g.id === req.params.id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  const isMember = db.groupMembers.find(m => m.groupId === group.id && m.userId === req.user.id);
  if (!isMember) return res.status(403).json({ error: 'Access denied' });

  const members = db.groupMembers.filter(m => m.groupId === group.id).map(m => {
    const user = db.users.find(u => u.id === m.userId);
    const { password: _, ...u } = user;
    return u;
  });
  const expenses = db.expenses.filter(e => e.groupId === group.id);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  res.json({ ...group, members, expenses, totalExpenses, expenseCount: expenses.length });
});

// PUT /api/groups/:id
router.put('/:id', authMiddleware, (req, res) => {
  const idx = db.groups.findIndex(g => g.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Group not found' });
  if (db.groups[idx].createdBy !== req.user.id) return res.status(403).json({ error: 'Only creator can edit group' });

  const { name, description, category } = req.body;
  db.groups[idx] = { ...db.groups[idx], name: name || db.groups[idx].name, description: description ?? db.groups[idx].description, category: category || db.groups[idx].category };
  res.json(db.groups[idx]);
});

// DELETE /api/groups/:id
router.delete('/:id', authMiddleware, (req, res) => {
  const idx = db.groups.findIndex(g => g.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Group not found' });
  if (db.groups[idx].createdBy !== req.user.id) return res.status(403).json({ error: 'Only creator can delete group' });

  db.groups.splice(idx, 1);
  // Remove related data
  db.groupMembers = db.groupMembers.filter(m => m.groupId !== req.params.id);
  db.expenses = db.expenses.filter(e => e.groupId !== req.params.id);
  res.json({ message: 'Group deleted' });
});

// POST /api/groups/:id/members - add member
router.post('/:id/members', authMiddleware, (req, res) => {
  const group = db.groups.find(g => g.id === req.params.id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId is required' });
  if (!db.users.find(u => u.id === userId)) return res.status(404).json({ error: 'User not found' });
  if (db.groupMembers.find(m => m.groupId === group.id && m.userId === userId)) return res.status(409).json({ error: 'User already in group' });

  db.groupMembers.push({ id: uuidv4(), groupId: group.id, userId, joinedAt: new Date().toISOString() });
  res.status(201).json({ message: 'Member added' });
});

// GET /api/groups/:id/balances - compute balances
router.get('/:id/balances', authMiddleware, (req, res) => {
  const group = db.groups.find(g => g.id === req.params.id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  const members = db.groupMembers.filter(m => m.groupId === group.id).map(m => m.userId);
  const expenses = db.expenses.filter(e => e.groupId === group.id);

  // net[userId] = totalPaid - totalOwed
  const net = {};
  members.forEach(uid => net[uid] = 0);

  expenses.forEach(exp => {
    net[exp.paidBy] = (net[exp.paidBy] || 0) + exp.amount;
    exp.participants.forEach(p => {
      net[p.userId] = (net[p.userId] || 0) - p.share;
    });
  });

  // Simplify debts
  const debts = [];
  const creditors = Object.entries(net).filter(([,v]) => v > 0).map(([id, amt]) => ({ id, amt }));
  const debtors = Object.entries(net).filter(([,v]) => v < 0).map(([id, amt]) => ({ id, amt: -amt }));

  let ci = 0, di = 0;
  while (ci < creditors.length && di < debtors.length) {
    const settle = Math.min(creditors[ci].amt, debtors[di].amt);
    if (settle > 0.01) {
      const fromUser = db.users.find(u => u.id === debtors[di].id);
      const toUser = db.users.find(u => u.id === creditors[ci].id);
      debts.push({ from: debtors[di].id, fromName: fromUser?.name, to: creditors[ci].id, toName: toUser?.name, amount: Math.round(settle * 100) / 100 });
    }
    creditors[ci].amt -= settle;
    debtors[di].amt -= settle;
    if (creditors[ci].amt < 0.01) ci++;
    if (debtors[di].amt < 0.01) di++;
  }

  const balances = members.map(uid => {
    const user = db.users.find(u => u.id === uid);
    return { userId: uid, name: user?.name, avatar: user?.avatar, netBalance: Math.round((net[uid] || 0) * 100) / 100 };
  });

  res.json({ balances, debts });
});

module.exports = router;
