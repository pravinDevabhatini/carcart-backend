const { IST, generateRefId } = require('../utils/helpers');

// Demo in-memory store (swap with User model for MongoDB)
let USERS = [
  { id:1,  refId:'CC001', name:'Rajesh Kumar',  email:'rajesh@carcart.in',   mobile:'98765 43210', bankName:'SBI',   accountNumber:'1234567890', ifsc:'SBIN0001234', branch:'Hyderabad Main', pan:'ABCDE1234F', aadhar:'1234-5678-9012', address:'Flat 101, Green Towers, Hyderabad', whatsappOptIn:true,  whatsappNumber:'9876543210', status:'active', group:'T1', role:'user', joinedDate:'Jan 2024', depositBalance:1500000 },
  { id:2,  refId:'CC002', name:'Priya Sharma',  email:'priya@carcart.in',    mobile:'98765 43211', bankName:'HDFC',  accountNumber:'9876543210', ifsc:'HDFC0001234', branch:'Kukatpally',     pan:'FGHIJ5678K', aadhar:'2345-6789-0123', address:'Plot 22, SR Nagar, Hyderabad',        whatsappOptIn:true,  whatsappNumber:'9876543211', status:'active', group:'T1', role:'user', joinedDate:'Feb 2024', depositBalance:1200000 },
  { id:3,  refId:'CC003', name:'Venkat Reddy',  email:'venkat@carcart.in',   mobile:'98765 43212', bankName:'ICICI', accountNumber:'1122334455', ifsc:'ICIC0001234', branch:'Ameerpet',       pan:'LMNOP9012Q', aadhar:'3456-7890-1234', address:'H.No 5-6, Ameerpet',                 whatsappOptIn:false, whatsappNumber:'',           status:'active', group:'T1', role:'user', joinedDate:'Feb 2024', depositBalance:1300000 },
  { id:4,  refId:'CC004', name:'Sunita Rao',    email:'sunita@carcart.in',   mobile:'98765 43213', bankName:'Axis',  accountNumber:'5566778899', ifsc:'UTIB0001234', branch:'Madhapur',       pan:'RSTUV3456W', aadhar:'4567-8901-2345', address:'402, Cyber Heights, Madhapur',        whatsappOptIn:true,  whatsappNumber:'9876543213', status:'active', group:'T1', role:'user', joinedDate:'Mar 2024', depositBalance:1350000 },
  { id:5,  refId:'CC005', name:'Anil Mehta',    email:'anil@carcart.in',     mobile:'98765 43214', bankName:'Kotak', accountNumber:'6677889900', ifsc:'KKBK0001234', branch:'Gachibowli',     pan:'XYZAB7890C', aadhar:'5678-9012-3456', address:'Villa 8, Gachibowli',                 whatsappOptIn:true,  whatsappNumber:'9876543214', status:'active', group:'T2', role:'user', joinedDate:'Mar 2024', depositBalance:1200000 },
  { id:6,  refId:'CC006', name:'Deepika Nair',  email:'deepika@carcart.in',  mobile:'98765 43215', bankName:'SBI',   accountNumber:'7788990011', ifsc:'SBIN0005678', branch:'Banjara Hills',  pan:'BCDEF2345G', aadhar:'6789-0123-4567', address:'Plot 14, Banjara Hills',              whatsappOptIn:true,  whatsappNumber:'9876543215', status:'active', group:'T2', role:'user', joinedDate:'Apr 2024', depositBalance:1100000 },
  { id:7,  refId:'CC007', name:'Suresh Pillai', email:'suresh@carcart.in',   mobile:'98765 43216', bankName:'HDFC',  accountNumber:'8899001122', ifsc:'HDFC0005678', branch:'Jubilee Hills',  pan:'CDEFG3456H', aadhar:'7890-1234-5678', address:'H.No 3-7, Jubilee Hills',             whatsappOptIn:false, whatsappNumber:'',           status:'active', group:'F1', role:'user', joinedDate:'Apr 2024', depositBalance:2200000 },
  { id:8,  refId:'CC008', name:'Kavita Singh',  email:'kavita@carcart.in',   mobile:'98765 43217', bankName:'ICICI', accountNumber:'9900112233', ifsc:'ICIC0005678', branch:'Kondapur',       pan:'DEFGH4567I', aadhar:'8901-2345-6789', address:'Apt 201, Kondapur',                   whatsappOptIn:true,  whatsappNumber:'9876543217', status:'active', group:'F1', role:'user', joinedDate:'May 2024', depositBalance:2000000 },
  { id:9,  refId:'CC009', name:'Ravi Shankar',  email:'ravi@carcart.in',     mobile:'98765 43218', bankName:'Axis',  accountNumber:'0011223344', ifsc:'UTIB0005678', branch:'Hitech City',    pan:'EFGHI5678J', aadhar:'9012-3456-7890', address:'Tower B, Hitech City',                whatsappOptIn:true,  whatsappNumber:'9876543218', status:'disabled',group:'F1', role:'user', joinedDate:'May 2024', depositBalance:1800000 },
  { id:10, refId:'CC010', name:'Meena Iyer',    email:'meena@carcart.in',    mobile:'98765 43219', bankName:'Kotak', accountNumber:'1122334455', ifsc:'KKBK0005678', branch:'Financial Dist', pan:'FGHIJ6789K', aadhar:'0123-4567-8901', address:'Villa 2, Financial District',         whatsappOptIn:false, whatsappNumber:'',           status:'active', group:'CR1',role:'user', joinedDate:'Jun 2024', depositBalance:9000000 },
];

// GET /api/users — all users (admin/superadmin/accountant)
const getUsers = (req, res) => {
  const { group, status, role } = req.query;
  let result = [...USERS];
  if (group)  result = result.filter(u => u.group === group);
  if (status) result = result.filter(u => u.status === status);
  if (role)   result = result.filter(u => u.role === role);
  res.json({ success: true, count: result.length, users: result, timestamp: IST() });
};

// GET /api/users/:id
const getUserById = (req, res) => {
  const user = USERS.find(u => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  // Non-admin can only see their own profile
  if (req.user.role === 'user' && req.user.userId !== user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json({ success: true, user, timestamp: IST() });
};

// POST /api/users — create user (admin only)
const createUser = (req, res) => {
  const now = IST();
  const newUser = {
    id: Date.now(),
    refId: generateRefId(USERS.length + 1),
    ...req.body,
    createdAt: now,
    updatedAt: now,
    depositBalance: 0,
  };
  USERS.push(newUser);
  res.status(201).json({ success: true, user: newUser, timestamp: now });
};

// PUT /api/users/:id — update user (admin only)
const updateUser = (req, res) => {
  const idx = USERS.findIndex(u => u.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  const now = IST();
  USERS[idx] = { ...USERS[idx], ...req.body, updatedAt: now };
  res.json({ success: true, user: USERS[idx], timestamp: now });
};

// PATCH /api/users/:id/status — toggle status (admin only)
const toggleStatus = (req, res) => {
  const user = USERS.find(u => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  const now = IST();
  user.status = user.status === 'active' ? 'disabled' : 'active';
  user.updatedAt = now;
  res.json({ success: true, status: user.status, timestamp: now });
};

// DELETE /api/users/:id — delete user (admin only)
const deleteUser = (req, res) => {
  const idx = USERS.findIndex(u => u.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  USERS.splice(idx, 1);
  res.json({ success: true, message: 'User deleted', timestamp: IST() });
};

// Export USERS for use in other controllers
const getUsersData = () => USERS;
const updateUsersData = (updated) => { USERS = updated; };

module.exports = { getUsers, getUserById, createUser, updateUser, toggleStatus, deleteUser, getUsersData, updateUsersData };
