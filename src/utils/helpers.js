const moment = require('moment-timezone');

// IST formatted timestamp
const IST = (date) => (date ? moment(date) : moment()).tz('Asia/Kolkata').format('DD MMM YYYY hh:mm:ss A');

// IST date only
const ISTDate = (date) => (date ? moment(date) : moment()).tz('Asia/Kolkata').format('DD MMM YYYY');

// Calculate profit for a car
const calcProfit = (soldPrice, totalCost) => {
  if (!soldPrice) return { margin: 0, gross: 0, dist: 0 };
  const margin = Math.round(soldPrice * 0.025);
  const gross = soldPrice - totalCost;
  const dist = gross - margin;
  return { margin, gross, dist };
};

// Auto-distribute investment equally
const autoDistribute = (totalCost, investorIds) => {
  if (!investorIds || investorIds.length === 0) return {};
  const perUser = Math.floor(totalCost / investorIds.length);
  const remainder = totalCost - perUser * investorIds.length;
  const split = {};
  investorIds.forEach((uid, i) => { split[uid] = i === 0 ? perUser + remainder : perUser; });
  return split;
};

// Format Indian Rupees
const formatINR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

// Generate Reference ID
const generateRefId = (index) => 'CC' + String(index).padStart(3, '0');

// 5-hour approval window from now
const approvalExpiry = () => moment().tz('Asia/Kolkata').add(5, 'hours').format('DD MMM YYYY hh:mm:ss A');

module.exports = { IST, ISTDate, calcProfit, autoDistribute, formatINR, generateRefId, approvalExpiry };
