const express = require('express');
const router = express.Router();
const {
  getCars, getCarById, createCar, updateCar, markSold,
  uploadPhotos, uploadDoc, toggleDealerVisibility, toggleBuyerVisibility
} = require('../controllers/carController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { uploadCarPhotos, uploadDoc: uploadDocMiddleware } = require('../middleware/uploadMiddleware');

// All routes require authentication
router.use(protect);

// GET /api/cars?status=sold|available|all&group=T1
router.get('/',    getCars);

// GET /api/cars/:id
router.get('/:id', getCarById);

// POST /api/cars — admin only
router.post('/',   restrictTo('admin'), createCar);

// PUT /api/cars/:id — admin only (edit price, details, etc.)
router.put('/:id', restrictTo('admin'), updateCar);

// PATCH /api/cars/:id/sold — admin only
router.patch('/:id/sold', restrictTo('admin'), markSold);

// POST /api/cars/:id/photos — upload up to 5 photos (admin only, mobile-friendly)
router.post('/:id/photos', restrictTo('admin'), (req, res, next) => {
  uploadCarPhotos(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
}, uploadPhotos);

// POST /api/cars/:id/docs — upload document (admin only)
router.post('/:id/docs', restrictTo('admin'), (req, res, next) => {
  uploadDocMiddleware(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
}, uploadDoc);

// PATCH /api/cars/:id/dealer-visibility — admin only
router.patch('/:id/dealer-visibility', restrictTo('admin'), toggleDealerVisibility);

// PATCH /api/cars/:id/buyer-visibility — admin only
router.patch('/:id/buyer-visibility',  restrictTo('admin'), toggleBuyerVisibility);

module.exports = router;
