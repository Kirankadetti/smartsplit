const express = require('express');
const router = express.Router();
const { db, uuidv4 } = require('../database');
const { authMiddleware } = require('../middleware/auth');

// GET /api/settlements - all settlements for current user
router.get('/', authMiddleware, (req, res) => {
  const settlements = db.settlements.filter(s => s.fromUserId === req.user.id || s.toUserId === req.user.id);
  res.json(settlements.map(s => enrichSettlement(s)));
});

// POST /api/settlements - record a settlement payment
router.post('/', authMiddleware, (req, res) => {
  const { toUserId, groupId, amount, note } = req.body;
  if (!toUserId || !groupId || !amount)
    return res.status(400).json({ error: 'toUserId, groupId, and amount are required' });

  const toUser = db.users.find(u => u.id === toUserId);
  if (!toUser) return res.status(404).json({ error: 'User not found' });

  const settlement = {
    id: uuidv4(),
    fromUserId: req.user.id,
    toUserId,
    groupId,
    amount: parseFloat(amount),
    currency: 'INR',
    note: note || '',
    createdAt: new Date().toISOString()
  };

  db.settlements.push(settlement);
  res.status(201).json(enrichSettlement(settlement));
});

// GET /api/settlements/summary - overall balance summary for current user
router.get('/summary', authMiddleware, (req, res) => {
  const memberGroupIds = db.groupMembers.filter(m => m.userId === req.user.id).map(m => m.groupId);
  const expenses = db.expenses.filter(e => memberGroupIds.includes(e.groupId));

  let totalOwed = 0;    // Others owe the user
  let totalOwing = 0;   // User owes others

  expenses.forEach(exp => {
    if (exp.paidBy === req.user.id) {
      exp.participants.forEach(p => {
        if (p.userId !== req.user.id && !p.settled) totalOwed += p.share;
      });
    } else {
      const myPart = exp.participants.find(p => p.userId === req.user.id);
      if (myPart && !myPart.settled) totalOwing += myPart.share;
    }
  });

  res.json({
    totalOwed: Math.round(totalOwed * 100) / 100,
    totalOwing: Math.round(totalOwing * 100) / 100,
    netBalance: Math.round((totalOwed - totalOwing) * 100) / 100
  });
});

function enrichSettlement(s) {
  const fromUser = db.users.find(u => u.id === s.fromUserId);
  const toUser = db.users.find(u => u.id === s.toUserId);
  const group = db.groups.find(g => g.id === s.groupId);
  return { ...s, fromUserName: fromUser?.name, toUserName: toUser?.name, groupName: group?.name };
}

module.exports = router;
