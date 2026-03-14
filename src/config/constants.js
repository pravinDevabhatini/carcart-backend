// Role definitions
const ROLES = {
  SUPER_ADMIN: 'superadmin',
  ADMIN: 'admin',
  ACCOUNTANT: 'accountant',
  USER: 'user',
};

// Role permissions matrix
const PERMISSIONS = {
  superadmin: {
    canViewDashboard: true,
    canEditCars: false,
    canAddCars: false,
    canMarkSold: false,
    canManageDeposits: false,
    canViewReports: true,
    canManageUsers: false,
    canAssignInvestments: false,
    canViewAllUsers: true,
    canSendWhatsApp: false,
    canUploadDocs: false,
  },
  admin: {
    canViewDashboard: true,
    canEditCars: true,
    canAddCars: true,
    canMarkSold: true,
    canManageDeposits: true,
    canViewReports: true,
    canManageUsers: true,
    canAssignInvestments: true,
    canViewAllUsers: true,
    canSendWhatsApp: true,
    canUploadDocs: true,
  },
  accountant: {
    canViewDashboard: true,
    canEditCars: false,
    canAddCars: false,
    canMarkSold: false,
    canManageDeposits: true,
    canViewReports: true,
    canManageUsers: false,
    canAssignInvestments: false,
    canViewAllUsers: true,
    canSendWhatsApp: false,
    canUploadDocs: true,
  },
  user: {
    canViewDashboard: true,   // own dashboard only
    canEditCars: false,
    canAddCars: false,
    canMarkSold: false,
    canManageDeposits: false,
    canViewReports: false,
    canManageUsers: false,
    canAssignInvestments: false,
    canViewAllUsers: false,
    canSendWhatsApp: false,
    canUploadDocs: false,
  },
};

const IST = (date) => {
  const moment = require('moment-timezone');
  return (date ? moment(date) : moment()).tz('Asia/Kolkata').format('DD MMM YYYY hh:mm:ss A');
};

const SERIES = {
  T: { label: 'T-Series', cap: '10 Lakhs', groups: ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10'] },
  F: { label: 'F-Series', cap: '50 Lakhs', groups: ['F1','F2','F3','F4','F5','F6','F7','F8','F9','F10'] },
  CR: { label: 'CR-Series', cap: '1 Crore', groups: ['CR1','CR2','CR3','CR4','CR5','CR6','CR7','CR8','CR9','CR10'] },
};

const MAX_INVESTORS_PER_CAR = 5;
const PLATFORM_MARGIN_PCT = 0.025; // 2.5%

module.exports = { ROLES, PERMISSIONS, IST, SERIES, MAX_INVESTORS_PER_CAR, PLATFORM_MARGIN_PCT };
