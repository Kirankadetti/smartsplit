const express = require('express');
const router = express.Router();
const { db, uuidv4 } = require('../database');
const { authMiddleware } = require('../middleware/auth');

// GET /api/expenses - all expenses for current user across groups
router.get('/', authMiddleware, (req, res) => {
  const memberGroupIds = db.groupMembers.filter(m => m.userId === req.user.id).map(m => m.groupId);
  const expenses = db.expenses.filter(e => memberGroupIds.includes(e.groupId)).map(e => enrichExpense(e));
  res.json(expenses);
});

// GET /api/expenses/:id
router.get('/:id', authMiddleware, (req, res) => {
  const exp = db.expenses.find(e => e.id === req.params.id);
  if (!exp) return res.status(404).json({ error: 'Expense not found' });
  res.json(enrichExpense(exp));
});

// POST /api/expenses - create expense
router.post('/', authMiddleware, (req, res) => {
  const { groupId, description, amount, category, splitType, participants, date } = req.body;

  if (!groupId || !description || !amount)
    return res.status(400).json({ error: 'groupId, description, and amount are required' });

  const group = db.groups.find(g => g.id === groupId);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  const isMember = db.groupMembers.find(m => m.groupId === groupId && m.userId === req.user.id);
  if (!isMember) return res.status(403).json({ error: 'Not a member of this group' });

  const parsedAmount = parseFloat(amount);
  let computedParticipants = participants;

  if (splitType === 'equal' || !participants) {
    const members = db.groupMembers.filter(m => m.groupId === groupId);
    const share = Math.round((parsedAmount / members.length) * 100) / 100;
    computedParticipants = members.map(m => ({ userId: m.userId, share, settled: false }));
  }

  const expense = {
    id: uuidv4(),
    groupId,
    description,
    amount: parsedAmount,
    currency: 'INR',
    category: category || 'other',
    paidBy: req.user.id,
    splitType: splitType || 'equal',
    participants: computedParticipants,
    date: date || new Date().toISOString(),
    createdAt: new Date().toISOString()
  };

  db.expenses.push(expense);
  res.status(201).json(enrichExpense(expense));
});

// PUT /api/expenses/:id
router.put('/:id', authMiddleware, (req, res) => {
  const idx = db.expenses.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Expense not found' });
  if (db.expenses[idx].paidBy !== req.user.id) return res.status(403).json({ error: 'Only payer can edit expense' });

  const { description, amount, category, date } = req.body;
  db.expenses[idx] = {
    ...db.expenses[idx],
    description: description || db.expenses[idx].description,
    amount: amount ? parseFloat(amount) : db.expenses[idx].amount,
    category: category || db.expenses[idx].category,
    date: date || db.expenses[idx].date,
    updatedAt: new Date().toISOString()
  };
  res.json(enrichExpense(db.expenses[idx]));
});

// DELETE /api/expenses/:id
router.delete('/:id', authMiddleware, (req, res) => {
  const idx = db.expenses.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Expense not found' });
  if (db.expenses[idx].paidBy !== req.user.id) return res.status(403).json({ error: 'Only payer can delete expense' });
  db.expenses.splice(idx, 1);
  res.json({ message: 'Expense deleted' });
});

// POST /api/expenses/:id/settle - mark participant as settled
router.post('/:id/settle', authMiddleware, (req, res) => {
  const exp = db.expenses.find(e => e.id === req.params.id);
  if (!exp) return res.status(404).json({ error: 'Expense not found' });

  const { userId } = req.body;
  const targetId = userId || req.user.id;
  const participant = exp.participants.find(p => p.userId === targetId);
  if (!participant) return res.status(404).json({ error: 'Participant not found' });
  participant.settled = true;

  res.json(enrichExpense(exp));
});

function enrichExpense(exp) {
  const paidByUser = db.users.find(u => u.id === exp.paidBy);
  const group = db.groups.find(g => g.id === exp.groupId);
  const participants = exp.participants.map(p => {
    const user = db.users.find(u => u.id === p.userId);
    return { ...p, name: user?.name, avatar: user?.avatar };
  });
  return {
    ...exp,
    paidByName: paidByUser?.name,
    paidByAvatar: paidByUser?.avatar,
    groupName: group?.name,
    participants
  };
}

module.exports = router;
