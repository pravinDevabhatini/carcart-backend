const { IST, autoDistribute, approvalExpiry } = require('../utils/helpers');
const { MAX_INVESTORS_PER_CAR } = require('../config/constants');
const { getCarsData } = require('./carController');

let INVESTMENT_REQUESTS = [];

// POST /api/investments/assign — admin assigns investors with auto-distribution
const assignInvestment = (req, res) => {
  const { carId, investorIds } = req.body;
  if (!carId || !investorIds || !Array.isArray(investorIds)) {
    return res.status(400).json({ error: 'carId and investorIds array are required' });
  }
  if (investorIds.length > MAX_INVESTORS_PER_CAR) {
    return res.status(400).json({ error: `Maximum ${MAX_INVESTORS_PER_CAR} investors allowed per car` });
  }
  const cars = getCarsData();
  const car = cars.find(c => c.id === Number(carId));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  if (car.status === 'sold') return res.status(400).json({ error: 'Cannot assign investors to a sold car' });

  const now = IST();
  const split = autoDistribute(car.totalCost, investorIds);

  // Update car investors
  car.investors = investorIds.map((uid, i) => ({
    userId: Number(uid),
    amount: split[uid],
    approvedAt: now,
    approvedBy: req.user.name,
  }));
  car.updatedAt = now;

  res.json({
    success: true,
    carId,
    carName: `${car.make} ${car.model}`,
    investorCount: investorIds.length,
    split,
    totalAssigned: car.totalCost,
    perInvestor: Math.floor(car.totalCost / investorIds.length),
    assignedAt: now,
    assignedBy: req.user.name,
  });
};

// POST /api/investments/request — user requests self-invest
const requestInvestment = (req, res) => {
  const { carId, amount } = req.body;
  if (!carId || !amount) return res.status(400).json({ error: 'carId and amount are required' });
  const cars = getCarsData();
  const car = cars.find(c => c.id === Number(carId));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  if (car.status === 'sold') return res.status(400).json({ error: 'Car is already sold' });
  if ((car.investors || []).length >= MAX_INVESTORS_PER_CAR) {
    return res.status(400).json({ error: `This car already has maximum ${MAX_INVESTORS_PER_CAR} investors` });
  }
  const now = IST();
  const expiry = approvalExpiry();
  const request = {
    id: Date.now(),
    carId: Number(carId),
    userId: req.user.userId,
    userName: req.user.name,
    amount: Number(amount),
    status: 'pending',
    requestedAt: now,
    expiresAt: expiry,
  };
  INVESTMENT_REQUESTS.push(request);
  res.status(201).json({
    success: true,
    request,
    message: 'Investment request submitted. Admin will approve within 5 hours.',
  });
};

// GET /api/investments/requests — get all pending requests (admin)
const getRequests = (req, res) => {
  res.json({ success: true, requests: INVESTMENT_REQUESTS, timestamp: IST() });
};

// POST /api/investments/approve/:id — admin approves a request
const approveRequest = (req, res) => {
  const request = INVESTMENT_REQUESTS.find(r => r.id === Number(req.params.id));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.status !== 'pending') return res.status(400).json({ error: 'Request already processed' });
  const cars = getCarsData();
  const car = cars.find(c => c.id === request.carId);
  if (!car) return res.status(404).json({ error: 'Car not found' });
  if ((car.investors || []).length >= MAX_INVESTORS_PER_CAR) {
    return res.status(400).json({ error: `Car already has ${MAX_INVESTORS_PER_CAR} investors` });
  }
  const now = IST();
  request.status = 'approved';
  request.approvedAt = now;
  request.approvedBy = req.user.name;
  car.investors = [...(car.investors || []), { userId: request.userId, amount: request.amount, approvedAt: now, approvedBy: req.user.name }];
  car.updatedAt = now;
  res.json({ success: true, request, message: 'Investment approved', timestamp: now });
};

// POST /api/investments/reject/:id — admin rejects a request
const rejectRequest = (req, res) => {
  const request = INVESTMENT_REQUESTS.find(r => r.id === Number(req.params.id));
  if (!request) return res.status(404).json({ error: 'Request not found' });
  const now = IST();
  request.status = 'rejected';
  request.rejectedAt = now;
  request.rejectedBy = req.user.name;
  request.rejectionNote = req.body.note || '';
  res.json({ success: true, request, timestamp: now });
};

module.exports = { assignInvestment, requestInvestment, getRequests, approveRequest, rejectRequest };
