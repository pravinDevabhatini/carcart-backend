const express = require('express');
const router = express.Router();
const { getDeposits, getUserBalance, addTransaction, getBalanceSummary } = require('../controllers/depositController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { uploadProof } = require('../middleware/uploadMiddleware');

router.use(protect);

// GET /api/deposits — all transactions
router.get('/', restrictTo('admin','superadmin','accountant'), getDeposits);

// GET /api/deposits/summary — balance summary
router.get('/summary', restrictTo('admin','superadmin','accountant'), getBalanceSummary);

// GET /api/deposits/balance/:userId
router.get('/balance/:userId', getUserBalance);

// POST /api/deposits/transaction — add transaction with optional proof upload
router.post('/transaction', restrictTo('admin','accountant'), (req, res, next) => {
  uploadProof(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
}, addTransaction);

module.exports = router;
