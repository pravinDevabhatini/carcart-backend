const express = require('express');
const router = express.Router();
const { sendMessage, getLog } = require('../controllers/whatsappController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.use(protect);

// POST /api/whatsapp/send — admin only
router.post('/send', restrictTo('admin'), sendMessage);

// GET /api/whatsapp/log — admin/superadmin
router.get('/log', restrictTo('admin','superadmin'), getLog);

module.exports = router;
