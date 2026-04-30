// In-memory database for SplitSmart
// In production, replace with PostgreSQL/MongoDB
require("./database");
const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB error:", err);
  }
};

// 👇 THIS LINE WAS MISSING
connectDB();
const db = {
  users: [],
  groups: [],
  expenses: [],
  settlements: [],
  groupMembers: []
};
// Seed demo data
async function seedData() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const users = [
    { id: uuidv4(), name: 'Alice Kumar', email: 'alice@demo.com', password: passwordHash, avatar: 'AK', createdAt: new Date().toISOString() },
    { id: uuidv4(), name: 'Bob Sharma', email: 'bob@demo.com', password: passwordHash, avatar: 'BS', createdAt: new Date().toISOString() },
    { id: uuidv4(), name: 'Carol Mehta', email: 'carol@demo.com', password: passwordHash, avatar: 'CM', createdAt: new Date().toISOString() },
    { id: uuidv4(), name: 'Dev Patel', email: 'dev@demo.com', password: passwordHash, avatar: 'DP', createdAt: new Date().toISOString() }
  ];

  db.users.push(...users);

  const group1Id = uuidv4();
  const group2Id = uuidv4();

  db.groups.push(
    { id: group1Id, name: 'Goa Trip 2025', description: 'Beach vacation with friends', category: 'trip', createdBy: users[0].id, createdAt: new Date().toISOString() },
    { id: group2Id, name: 'Flat Expenses', description: 'Monthly shared flat costs', category: 'home', createdBy: users[1].id, createdAt: new Date().toISOString() }
  );

  // All 4 in group1, first 3 in group2
  db.groupMembers.push(
    { id: uuidv4(), groupId: group1Id, userId: users[0].id, joinedAt: new Date().toISOString() },
    { id: uuidv4(), groupId: group1Id, userId: users[1].id, joinedAt: new Date().toISOString() },
    { id: uuidv4(), groupId: group1Id, userId: users[2].id, joinedAt: new Date().toISOString() },
    { id: uuidv4(), groupId: group1Id, userId: users[3].id, joinedAt: new Date().toISOString() },
    { id: uuidv4(), groupId: group2Id, userId: users[1].id, joinedAt: new Date().toISOString() },
    { id: uuidv4(), groupId: group2Id, userId: users[2].id, joinedAt: new Date().toISOString() },
    { id: uuidv4(), groupId: group2Id, userId: users[3].id, joinedAt: new Date().toISOString() }
  );

  // Sample expenses
  const exp1Id = uuidv4();
  const exp2Id = uuidv4();
  const exp3Id = uuidv4();

  db.expenses.push(
    {
      id: exp1Id,
      groupId: group1Id,
      description: 'Hotel booking - Goa Beach Resort',
      amount: 12000,
      currency: 'INR',
      category: 'accommodation',
      paidBy: users[0].id,
      splitType: 'equal',
      participants: users.map(u => ({ userId: u.id, share: 3000, settled: false })),
      date: new Date().toISOString(),
      createdAt: new Date().toISOString()
    },
    {
      id: exp2Id,
      groupId: group1Id,
      description: 'Flight tickets',
      amount: 24000,
      currency: 'INR',
      category: 'transport',
      paidBy: users[1].id,
      splitType: 'equal',
      participants: users.map(u => ({ userId: u.id, share: 6000, settled: false })),
      date: new Date().toISOString(),
      createdAt: new Date().toISOString()
    },
    {
      id: exp3Id,
      groupId: group2Id,
      description: 'Electricity Bill - March',
      amount: 1800,
      currency: 'INR',
      category: 'utilities',
      paidBy: users[2].id,
      splitType: 'equal',
      participants: [users[1], users[2], users[3]].map(u => ({ userId: u.id, share: 600, settled: false })),
      date: new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
  );

  console.log('✅ Demo data seeded. Login: alice@demo.com / password123');
}

seedData();

module.exports = { db, uuidv4 };
