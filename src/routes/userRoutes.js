const express = require('express');
const router = express.Router();
const { getUsers, getUserById, createUser, updateUser, toggleStatus, deleteUser } = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// GET /api/users — admin, superadmin, accountant
router.get('/',    restrictTo('admin','superadmin','accountant'), getUsers);

// GET /api/users/:id — own profile (user) or any (admin/superadmin/accountant)
router.get('/:id', getUserById);

// POST /api/users — admin only
router.post('/',   restrictTo('admin'), createUser);

// PUT /api/users/:id — admin only
router.put('/:id', restrictTo('admin'), updateUser);

// PATCH /api/users/:id/status — admin only
router.patch('/:id/status', restrictTo('admin'), toggleStatus);

// DELETE /api/users/:id — admin only
router.delete('/:id', restrictTo('admin'), deleteUser);

module.exports = router;
