const { IST } = require('../utils/helpers');
const { getUsersData } = require('./userController');

let TRANSACTIONS = [
  { id:1, userId:1,  amount:1500000, type:'credit', note:'Initial deposit',  transactionDate:'01 Jan 2024 10:00 AM', createdBy:'Admin', proofUrl:null, proofName:null },
  { id:2, userId:7,  amount:2200000, type:'credit', note:'F-Series entry',   transactionDate:'01 Apr 2024 11:30 AM', createdBy:'Admin', proofUrl:null, proofName:null },
  { id:3, userId:10, amount:9000000, type:'credit', note:'CR-Series entry',  transactionDate:'01 Jun 2024 09:15 AM', createdBy:'Admin', proofUrl:null, proofName:null },
  { id:4, userId:2,  amount:1200000, type:'credit', note:'Initial deposit',  transactionDate:'05 Feb 2024 02:00 PM', createdBy:'Admin', proofUrl:null, proofName:null },
  { id:5, userId:3,  amount:1300000, type:'credit', note:'Initial deposit',  transactionDate:'10 Feb 2024 03:30 PM', createdBy:'Admin', proofUrl:null, proofName:null },
];

// GET /api/deposits — all transactions
const getDeposits = (req, res) => {
  const { userId } = req.query;
  let result = [...TRANSACTIONS];
  if (userId) result = result.filter(t => t.userId === Number(userId));
  if (req.user.role === 'user') result = result.filter(t => t.userId === req.user.userId);
  // Build deposit balances
  const balances = {};
  TRANSACTIONS.forEach(t => {
    if (!balances[t.userId]) balances[t.userId] = 0;
    balances[t.userId] += t.type === 'credit' ? t.amount : -t.amount;
  });
  res.json({ success: true, transactions: result.sort((a,b)=>b.id-a.id), balances, timestamp: IST() });
};

// GET /api/deposits/balance/:userId
const getUserBalance = (req, res) => {
  const uid = Number(req.params.userId);
  if (req.user.role === 'user' && req.user.userId !== uid) return res.status(403).json({ error: 'Access denied' });
  const txns = TRANSACTIONS.filter(t => t.userId === uid);
  const balance = txns.reduce((s, t) => s + (t.type === 'credit' ? t.amount : -t.amount), 0);
  res.json({ success: true, userId: uid, balance, transactions: txns.sort((a,b)=>b.id-a.id), timestamp: IST() });
};

// POST /api/deposits/transaction — add transaction (admin/accountant)
const addTransaction = (req, res) => {
  const now = IST();
  const uid = Number(req.body.userId);
  const amount = Number(req.body.amount);
  if (!uid || !amount) return res.status(400).json({ error: 'userId and amount are required' });
  if (!['credit','debit'].includes(req.body.type)) return res.status(400).json({ error: 'type must be credit or debit' });
  const txn = {
    id: Date.now(),
    userId: uid,
    amount,
    type: req.body.type,
    note: req.body.note || '',
    transactionDate: now,
    createdBy: req.user.name,
    proofUrl: req.file ? `/uploads/proofs/${req.file.filename}` : null,
    proofName: req.file ? req.file.originalname : null,
  };
  TRANSACTIONS.push(txn);
  // Recalculate balance
  const userTxns = TRANSACTIONS.filter(t => t.userId === uid);
  const newBalance = userTxns.reduce((s, t) => s + (t.type === 'credit' ? t.amount : -t.amount), 0);
  res.status(201).json({ success: true, transaction: txn, newBalance, timestamp: now });
};

// GET all deposit balances summary
const getBalanceSummary = (req, res) => {
  const balances = {};
  TRANSACTIONS.forEach(t => {
    if (!balances[t.userId]) balances[t.userId] = 0;
    balances[t.userId] += t.type === 'credit' ? t.amount : -t.amount;
  });
  const total = Object.values(balances).reduce((a, b) => a + b, 0);
  res.json({ success: true, balances, totalDeposited: total, timestamp: IST() });
};

const getTransactionsData = () => TRANSACTIONS;

module.exports = { getDeposits, getUserBalance, addTransaction, getBalanceSummary, getTransactionsData };
