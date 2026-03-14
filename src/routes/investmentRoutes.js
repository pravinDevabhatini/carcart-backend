const express = require('express');
const router = express.Router();
const { assignInvestment, requestInvestment, getRequests, approveRequest, rejectRequest } = require('../controllers/investmentController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.use(protect);

// POST /api/investments/assign — admin assigns investors, auto-distributes equally
router.post('/assign', restrictTo('admin'), assignInvestment);

// POST /api/investments/request — user self-invests (pending admin approval)
router.post('/request', restrictTo('user'), requestInvestment);

// GET /api/investments/requests — admin views all pending requests
router.get('/requests', restrictTo('admin'), getRequests);

// POST /api/investments/approve/:id — admin approves request
router.post('/approve/:id', restrictTo('admin'), approveRequest);

// POST /api/investments/reject/:id — admin rejects request
router.post('/reject/:id', restrictTo('admin'), rejectRequest);

module.exports = router;
