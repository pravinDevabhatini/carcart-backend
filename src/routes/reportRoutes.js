const express = require('express');
const router = express.Router();
const { getOverview, getGroupReport, getUserReport, getCarReport, getMonthReport } = require('../controllers/reportController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.use(protect);
router.use(restrictTo('admin','superadmin','accountant'));

// GET /api/reports/overview
router.get('/overview', getOverview);

// GET /api/reports/groups
router.get('/groups', getGroupReport);

// GET /api/reports/users
router.get('/users', getUserReport);

// GET /api/reports/cars
router.get('/cars', getCarReport);

// GET /api/reports/months
router.get('/months', getMonthReport);

module.exports = router;
