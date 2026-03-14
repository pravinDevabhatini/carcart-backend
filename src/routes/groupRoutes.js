const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getCarsData } = require('../controllers/carController');
const { getUsersData } = require('../controllers/userController');
const { IST } = require('../utils/helpers');
const { SERIES } = require('../config/constants');

router.use(protect);

// GET /api/groups — all groups with member + car counts
router.get('/', (req, res) => {
  const cars  = getCarsData();
  const users = getUsersData();
  const groups = Object.entries(SERIES).flatMap(([key, series]) =>
    series.groups.map(g => {
      const members = users.filter(u => u.group === g);
      const gCars   = cars.filter(c => c.group === g);
      const soldCars = gCars.filter(c => c.status === 'sold');
      return {
        group:   g,
        series:  series.label,
        cap:     series.cap,
        members: members.length,
        cars:    gCars.length,
        sold:    soldCars.length,
        available: gCars.filter(c => c.status === 'available').length,
      };
    })
  );
  res.json({ success: true, groups, timestamp: IST() });
});

// GET /api/groups/:id — single group details
router.get('/:id', (req, res) => {
  const gid   = req.params.id;
  const cars  = getCarsData();
  const users = getUsersData();
  const members = users.filter(u => u.group === gid);
  const gCars   = cars.filter(c => c.group === gid);
  const ser = Object.values(SERIES).find(s => s.groups.includes(gid));
  if (!ser) return res.status(404).json({ error: 'Group not found' });
  res.json({ success: true, group: gid, series: ser.label, cap: ser.cap, members, cars: gCars, timestamp: IST() });
});

module.exports = router;
