const { IST, calcProfit } = require('../utils/helpers');
const { MAX_INVESTORS_PER_CAR } = require('../config/constants');

// Demo in-memory store
let CARS = [
  { id:1, make:'Toyota',  model:'Fortuner', year:'2022', variant:'4x4 AT',      transmission:'Automatic', fuelType:'Diesel',  purchasePrice:3200000, serviceCharges:80000,  totalCost:3280000, status:'sold', soldPrice:4800000, group:'F1', investors:[{userId:7,amount:1100000},{userId:8,amount:1100000},{userId:9,amount:1080000}], purchaseDate:'Jan 2024', soldDate:'15 Apr 2024 10:30 AM', dealerName:'Kumar Motors',  dealerContact:'9876501234', showDealerToPartners:false, buyerName:'Amit Shah',     buyerContact:'9988776655', showBuyerToPartners:false, photos:[], documents:[], createdAt:'Jan 2024', updatedAt:'15 Apr 2024 10:30 AM IST' },
  { id:2, make:'Honda',   model:'City',     year:'2021', variant:'VX CVT',       transmission:'Automatic', fuelType:'Petrol',  purchasePrice:980000,  serviceCharges:45000,  totalCost:1025000, status:'sold', soldPrice:1350000, group:'T1', investors:[{userId:1,amount:260000},{userId:2,amount:255000},{userId:3,amount:255000},{userId:4,amount:255000}], purchaseDate:'Feb 2024', soldDate:'20 Mar 2024 02:15 PM', dealerName:'City Auto', dealerContact:'9876502222', showDealerToPartners:false, buyerName:'Ritu Verma', buyerContact:'9911223344', showBuyerToPartners:false, photos:[], documents:[], createdAt:'Feb 2024', updatedAt:'20 Mar 2024 02:15 PM IST' },
  { id:3, make:'Maruti',  model:'Ertiga',   year:'2023', variant:'ZXi Plus',     transmission:'Manual',    fuelType:'Hybrid',  purchasePrice:1150000, serviceCharges:35000,  totalCost:1185000, status:'available', soldPrice:null, group:'T2', investors:[{userId:5,amount:600000},{userId:6,amount:585000}], purchaseDate:'Mar 2024', soldDate:null, dealerName:'Maruti Hub', dealerContact:'9876503333', showDealerToPartners:true, buyerName:'', buyerContact:'', showBuyerToPartners:false, photos:[], documents:[], createdAt:'Mar 2024', updatedAt:'Mar 2024' },
  { id:4, make:'BMW',     model:'X5',       year:'2023', variant:'xDrive40i',    transmission:'Automatic', fuelType:'Petrol',  purchasePrice:8500000, serviceCharges:250000, totalCost:8750000, status:'available', soldPrice:null, group:'CR1', investors:[{userId:10,amount:8750000}], purchaseDate:'May 2024', soldDate:null, dealerName:'Premium BMW', dealerContact:'9876504444', showDealerToPartners:true, buyerName:'', buyerContact:'', showBuyerToPartners:false, photos:[], documents:[], createdAt:'May 2024', updatedAt:'May 2024' },
  { id:5, make:'Hyundai', model:'Creta',    year:'2022', variant:'SX Opt CVT',   transmission:'CVT',       fuelType:'Petrol',  purchasePrice:1400000, serviceCharges:60000,  totalCost:1460000, status:'sold', soldPrice:1850000, group:'T1', investors:[{userId:1,amount:295000},{userId:2,amount:290000},{userId:3,amount:290000},{userId:4,amount:290000},{userId:5,amount:295000}], purchaseDate:'Mar 2024', soldDate:'22 May 2024 11:00 AM', dealerName:'Hyundai Star', dealerContact:'9876505555', showDealerToPartners:false, buyerName:'Prashant Reddy', buyerContact:'9900112233', showBuyerToPartners:false, photos:[], documents:[], createdAt:'Mar 2024', updatedAt:'22 May 2024 11:00 AM IST' },
  { id:6, make:'Kia',     model:'Seltos',   year:'2023', variant:'HTX Plus',     transmission:'CVT',       fuelType:'Petrol',  purchasePrice:1600000, serviceCharges:55000,  totalCost:1655000, status:'available', soldPrice:null, group:'T2', investors:[{userId:5,amount:830000},{userId:6,amount:825000}], purchaseDate:'Jun 2024', soldDate:null, dealerName:'Kia World', dealerContact:'9876506666', showDealerToPartners:true, buyerName:'', buyerContact:'', showBuyerToPartners:false, photos:[], documents:[], createdAt:'Jun 2024', updatedAt:'Jun 2024' },
];

// GET /api/cars — all or filtered
const getCars = (req, res) => {
  const { status, group } = req.query;
  let result = [...CARS];
  if (status && status !== 'all') result = result.filter(c => c.status === status);
  if (group) result = result.filter(c => c.group === group);
  // For user role: filter dealer/buyer visibility
  if (req.user.role === 'user') {
    result = result.map(c => ({
      ...c,
      dealerName: c.showDealerToPartners ? c.dealerName : '(Hidden)',
      dealerContact: c.showDealerToPartners ? c.dealerContact : '(Hidden)',
      buyerName: c.showBuyerToPartners ? c.buyerName : '(Hidden)',
      buyerContact: c.showBuyerToPartners ? c.buyerContact : '(Hidden)',
    }));
  }
  res.json({ success: true, count: result.length, cars: result, timestamp: IST() });
};

// GET /api/cars/:id
const getCarById = (req, res) => {
  const car = CARS.find(c => c.id === Number(req.params.id));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  let result = { ...car };
  if (req.user.role === 'user') {
    result.dealerName = car.showDealerToPartners ? car.dealerName : '(Hidden by Admin)';
    result.dealerContact = car.showDealerToPartners ? car.dealerContact : '(Hidden by Admin)';
    result.buyerName = car.showBuyerToPartners ? car.buyerName : '(Hidden by Admin)';
    result.buyerContact = car.showBuyerToPartners ? car.buyerContact : '(Hidden by Admin)';
  }
  res.json({ success: true, car: result, timestamp: IST() });
};

// POST /api/cars — create car (admin only)
const createCar = (req, res) => {
  const now = IST();
  const bp = Number(req.body.purchasePrice) || 0;
  const sc = Number(req.body.serviceCharges) || 0;
  const newCar = {
    id: Date.now(),
    ...req.body,
    purchasePrice: bp,
    serviceCharges: sc,
    totalCost: bp + sc,
    status: 'available',
    soldPrice: null,
    soldDate: null,
    investors: [],
    photos: [],
    documents: [],
    createdAt: now,
    updatedAt: now,
    createdBy: req.user.name,
  };
  CARS.push(newCar);
  res.status(201).json({ success: true, car: newCar, timestamp: now });
};

// PUT /api/cars/:id — update car (admin only)
const updateCar = (req, res) => {
  const idx = CARS.findIndex(c => c.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Car not found' });
  const now = IST();
  const bp = Number(req.body.purchasePrice) || CARS[idx].purchasePrice;
  const sc = Number(req.body.serviceCharges) || CARS[idx].serviceCharges;
  CARS[idx] = { ...CARS[idx], ...req.body, purchasePrice: bp, serviceCharges: sc, totalCost: bp + sc, updatedAt: now, updatedBy: req.user.name };
  res.json({ success: true, car: CARS[idx], timestamp: now });
};

// PATCH /api/cars/:id/sold — mark as sold (admin only)
const markSold = (req, res) => {
  const car = CARS.find(c => c.id === Number(req.params.id));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  if (car.status === 'sold') return res.status(400).json({ error: 'Car already marked as sold' });
  const now = IST();
  const soldPrice = Number(req.body.soldPrice);
  if (!soldPrice) return res.status(400).json({ error: 'Sold price is required' });
  const { margin, gross, dist } = calcProfit(soldPrice, car.totalCost);
  car.status = 'sold';
  car.soldPrice = soldPrice;
  car.soldDate = now;
  car.grossProfit = gross;
  car.platformMargin = margin;
  car.distributableAmt = dist;
  car.buyerName = req.body.buyerName || '';
  car.buyerContact = req.body.buyerContact || '';
  car.showBuyerToPartners = req.body.showBuyerToPartners || false;
  car.updatedAt = now;
  car.updatedBy = req.user.name;
  res.json({ success: true, car, profit: { soldPrice, gross, margin, dist }, timestamp: now });
};

// POST /api/cars/:id/photos — upload photos (admin only, max 5)
const uploadPhotos = (req, res) => {
  const car = CARS.find(c => c.id === Number(req.params.id));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files uploaded' });
  const now = IST();
  const remaining = MAX_INVESTORS_PER_CAR - (car.photos || []).length;
  if (remaining <= 0) return res.status(400).json({ error: 'Maximum 5 photos already uploaded' });
  const newPhotos = req.files.slice(0, remaining).map(f => ({ url: `/uploads/car-photos/${f.filename}`, filename: f.filename, uploadedAt: now, uploadedBy: req.user.name }));
  car.photos = [...(car.photos || []), ...newPhotos];
  car.updatedAt = now;
  res.json({ success: true, photos: car.photos, uploadedCount: newPhotos.length, timestamp: now });
};

// POST /api/cars/:id/docs — upload document (admin only)
const uploadDoc = (req, res) => {
  const car = CARS.find(c => c.id === Number(req.params.id));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const now = IST();
  const doc = { url: `/uploads/documents/${req.file.filename}`, filename: req.file.filename, docType: req.body.docType || 'other', uploadedAt: now, uploadedBy: req.user.name };
  car.documents = [...(car.documents || []), doc];
  car.updatedAt = now;
  res.json({ success: true, doc, timestamp: now });
};

// PATCH /api/cars/:id/dealer-visibility
const toggleDealerVisibility = (req, res) => {
  const car = CARS.find(c => c.id === Number(req.params.id));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  car.showDealerToPartners = !!req.body.showDealerToPartners;
  car.updatedAt = IST();
  res.json({ success: true, showDealerToPartners: car.showDealerToPartners, timestamp: car.updatedAt });
};

// PATCH /api/cars/:id/buyer-visibility
const toggleBuyerVisibility = (req, res) => {
  const car = CARS.find(c => c.id === Number(req.params.id));
  if (!car) return res.status(404).json({ error: 'Car not found' });
  car.showBuyerToPartners = !!req.body.showBuyerToPartners;
  car.updatedAt = IST();
  res.json({ success: true, showBuyerToPartners: car.showBuyerToPartners, timestamp: car.updatedAt });
};

const getCarsData = () => CARS;

module.exports = { getCars, getCarById, createCar, updateCar, markSold, uploadPhotos, uploadDoc, toggleDealerVisibility, toggleBuyerVisibility, getCarsData };
