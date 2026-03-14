const { IST, calcProfit } = require('../utils/helpers');
const { SERIES } = require('../config/constants');
const { getCarsData } = require('./carController');
const { getUsersData } = require('./userController');
const { getTransactionsData } = require('./depositController');

// Helper: get wallet for a user
const getWallet = (userId, cars, txns) => {
  const userTxns = txns.filter(t => t.userId === userId);
  const dep = userTxns.reduce((s, t) => s + (t.type === 'credit' ? t.amount : -t.amount), 0);
  let invested = 0, earned = 0, comm = 0;
  const myCars = [];
  cars.forEach(car => {
    const inv = (car.investors || []).find(i => i.userId === userId);
    if (inv) {
      invested += inv.amount;
      myCars.push(car);
      if (car.status === 'sold') {
        const tot = (car.investors || []).reduce((s, i) => s + i.amount, 0);
        const r = inv.amount / tot;
        const { dist, margin } = calcProfit(car.soldPrice, car.totalCost);
        earned += r * dist;
        comm += r * margin;
      }
    }
  });
  return { dep, invested, balance: dep - invested + earned, earned, comm, myCars };
};

// GET /api/reports/overview
const getOverview = (req, res) => {
  const cars = getCarsData();
  const users = getUsersData();
  const txns = getTransactionsData();
  const sold = cars.filter(c => c.status === 'sold');
  const avail = cars.filter(c => c.status === 'available');
  const totInv = cars.reduce((s, c) => s + (c.investors || []).reduce((a, i) => a + i.amount, 0), 0);
  const totP = sold.reduce((s, c) => s + calcProfit(c.soldPrice, c.totalCost).gross, 0);
  const totM = sold.reduce((s, c) => s + calcProfit(c.soldPrice, c.totalCost).margin, 0);
  const totD = sold.reduce((s, c) => s + calcProfit(c.soldPrice, c.totalCost).dist, 0);
  const soldCars = sold.map(car => {
    const { gross, margin, dist } = calcProfit(car.soldPrice, car.totalCost);
    return { id: car.id, name: `${car.make} ${car.model} (${car.year})`, group: car.group, investors: (car.investors||[]).length, totalCost: car.totalCost, soldPrice: car.soldPrice, gross, margin, dist };
  });
  const availCars = avail.map(car => {
    const invested = (car.investors || []).reduce((s, i) => s + i.amount, 0);
    return { id: car.id, name: `${car.make} ${car.model} (${car.year})`, group: car.group, investors: (car.investors||[]).length, totalCost: car.totalCost, invested };
  });
  const partnersSold = users.map(u => {
    const w = getWallet(u.id, cars, txns);
    const soldInv = sold.filter(c => (c.investors||[]).find(i => i.userId === u.id));
    return { id: u.id, name: u.name, refId: u.refId, group: u.group, invested: w.invested, soldCost: soldInv.reduce((s,c)=>s+c.totalCost,0), earned: w.earned, comm: w.comm };
  }).filter(p => p.invested > 0 || p.earned > 0);
  res.json({ success: true, summary: { totalInvested: totInv, grossProfit: totP, commission: totM, distributed: totD, totalCars: cars.length, soldCars: sold.length, availCars: avail.length, activeUsers: users.filter(u=>u.status==='active').length }, soldCars, availCars, partnersSold, generatedAt: IST() });
};

// GET /api/reports/groups
const getGroupReport = (req, res) => {
  const cars = getCarsData();
  const users = getUsersData();
  const sold = cars.filter(c => c.status === 'sold');
  const avail = cars.filter(c => c.status === 'available');
  const allGroups = Object.values(SERIES).flatMap(s => s.groups);
  const soldGroups = allGroups.filter(g => sold.some(c => c.group === g)).map(g => {
    const gS = sold.filter(c => c.group === g);
    const gI = gS.reduce((s,c)=>(s+(c.investors||[]).reduce((a,i)=>a+i.amount,0)),0);
    const gCost = gS.reduce((s,c)=>s+c.totalCost,0);
    const gRev = gS.reduce((s,c)=>s+(c.soldPrice||0),0);
    const gP = gS.reduce((s,c)=>s+calcProfit(c.soldPrice,c.totalCost).gross,0);
    const gM = gS.reduce((s,c)=>s+calcProfit(c.soldPrice,c.totalCost).margin,0);
    const gD = gS.reduce((s,c)=>s+calcProfit(c.soldPrice,c.totalCost).dist,0);
    const ser = Object.entries(SERIES).find(([,s])=>s.groups.includes(g));
    return { group: g, series: ser?ser[1].label:'?', members: users.filter(u=>u.group===g).length, carsSold: gS.length, invested: gI, cost: gCost, revenue: gRev, profit: gP, margin: gM, distributed: gD };
  });
  const availGroups = allGroups.filter(g => avail.some(c => c.group === g)).map(g => {
    const gA = avail.filter(c => c.group === g);
    const gI = gA.reduce((s,c)=>(s+(c.investors||[]).reduce((a,i)=>a+i.amount,0)),0);
    const ser = Object.entries(SERIES).find(([,s])=>s.groups.includes(g));
    return { group: g, series: ser?ser[1].label:'?', members: users.filter(u=>u.group===g).length, carsAvail: gA.length, invested: gI, cost: gA.reduce((s,c)=>s+c.totalCost,0) };
  });
  res.json({ success: true, soldGroups, availGroups, generatedAt: IST() });
};

// GET /api/reports/users
const getUserReport = (req, res) => {
  const cars = getCarsData();
  const users = getUsersData();
  const txns = getTransactionsData();
  const report = users.map(u => {
    const w = getWallet(u.id, cars, txns);
    return { id: u.id, name: u.name, refId: u.refId, group: u.group, status: u.status, deposited: w.dep, invested: w.invested, profit: w.earned, commission: w.comm, balance: w.balance };
  });
  res.json({ success: true, users: report, generatedAt: IST() });
};

// GET /api/reports/cars
const getCarReport = (req, res) => {
  const cars = getCarsData();
  const sold = cars.filter(c => c.status === 'sold').map(car => {
    const { gross, margin, dist } = calcProfit(car.soldPrice, car.totalCost);
    return { id: car.id, name: `${car.make} ${car.model}`, year: car.year, group: car.group, fuel: car.fuelType, members: (car.investors||[]).length, buyPrice: car.purchasePrice, service: car.serviceCharges, totalCost: car.totalCost, soldPrice: car.soldPrice, gross, margin, dist, soldDate: car.soldDate };
  });
  const avail = cars.filter(c => c.status === 'available').map(car => {
    const invested = (car.investors||[]).reduce((s,i)=>s+i.amount,0);
    return { id: car.id, name: `${car.make} ${car.model}`, year: car.year, group: car.group, fuel: car.fuelType, members: (car.investors||[]).length, buyPrice: car.purchasePrice, service: car.serviceCharges, totalCost: car.totalCost, invested };
  });
  res.json({ success: true, sold, avail, generatedAt: IST() });
};

// GET /api/reports/months
const getMonthReport = (req, res) => {
  const cars = getCarsData();
  const users = getUsersData();
  const txns = getTransactionsData();
  const sold = cars.filter(c => c.status === 'sold');
  const months = {};
  sold.forEach(car => {
    const mo = car.soldDate ? car.soldDate.split(' ').slice(0,3).join(' ') : 'Unknown';
    if (!months[mo]) months[mo] = { n:0, rev:0, buy:0, svc:0, total:0, gp:0, dist:0, margin:0, cars:[], partnerIds:new Set(), groups:new Set() };
    const { gross, dist, margin } = calcProfit(car.soldPrice, car.totalCost);
    months[mo].n++;
    months[mo].rev += car.soldPrice;
    months[mo].buy += car.purchasePrice;
    months[mo].svc += car.serviceCharges;
    months[mo].total += car.totalCost;
    months[mo].gp += gross;
    months[mo].dist += dist;
    months[mo].margin += margin;
    months[mo].cars.push(car);
    (car.investors||[]).forEach(i => months[mo].partnerIds.add(i.userId));
    months[mo].groups.add(car.group);
  });
  const result = Object.entries(months).map(([month, d]) => ({
    month,
    carsSold: d.n,
    totalBuy: d.buy, totalService: d.svc, totalCost: d.total, totalSold: d.rev,
    grossProfit: d.gp, commission: d.margin, distributed: d.dist,
    cars: d.cars.map(car => {
      const { gross, dist, margin } = calcProfit(car.soldPrice, car.totalCost);
      return { id: car.id, name: `${car.make} ${car.model} (${car.year})`, group: car.group, buy: car.purchasePrice, service: car.serviceCharges, total: car.totalCost, sold: car.soldPrice, gross, margin, dist };
    }),
    partners: users.filter(u => d.partnerIds.has(u.id)).map(u => {
      const mCars = d.cars.filter(c => (c.investors||[]).find(i=>i.userId===u.id));
      const inv = mCars.reduce((s,c)=>{const i=(c.investors||[]).find(x=>x.userId===u.id);return s+(i?i.amount:0)},0);
      const profit = mCars.reduce((s,c)=>{const tot=(c.investors||[]).reduce((a,i)=>a+i.amount,0);const i=(c.investors||[]).find(x=>x.userId===u.id);if(!i)return s;return s+(i.amount/tot)*calcProfit(c.soldPrice,c.totalCost).dist},0);
      const comm = mCars.reduce((s,c)=>{const tot=(c.investors||[]).reduce((a,i)=>a+i.amount,0);const i=(c.investors||[]).find(x=>x.userId===u.id);if(!i)return s;return s+(i.amount/tot)*calcProfit(c.soldPrice,c.totalCost).margin},0);
      return { id: u.id, name: u.name, group: u.group, invested: inv, profit, comm };
    }),
    groups: [...d.groups],
  }));
  res.json({ success: true, months: result, generatedAt: IST() });
};

module.exports = { getOverview, getGroupReport, getUserReport, getCarReport, getMonthReport };
