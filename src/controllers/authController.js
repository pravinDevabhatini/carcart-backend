const jwt = require('jsonwebtoken');
const { IST } = require('../utils/helpers');

// Demo in-memory accounts (replace with User.findOne() for MongoDB)
const DEMO_ACCOUNTS = [
  { id: 'sa1', username: 'superadmin', password: 'super123',  role: 'superadmin',  name: 'Super Admin',   userId: null },
  { id: 'a1',  username: 'admin',      password: 'admin123',  role: 'admin',       name: 'Admin',         userId: null },
  { id: 'ac1', username: 'accountant', password: 'acct123',   role: 'accountant',  name: 'Accountant',    userId: null },
  { id: 'u1',  username: 'rajesh',     password: 'user123',   role: 'user',        name: 'Rajesh Kumar',  userId: 1 },
  { id: 'u2',  username: 'priya',      password: 'user123',   role: 'user',        name: 'Priya Sharma',  userId: 2 },
  { id: 'u3',  username: 'venkat',     password: 'user123',   role: 'user',        name: 'Venkat Reddy',  userId: 3 },
  { id: 'u4',  username: 'sunita',     password: 'user123',   role: 'user',        name: 'Sunita Rao',    userId: 4 },
  { id: 'u5',  username: 'anil',       password: 'user123',   role: 'user',        name: 'Anil Mehta',    userId: 5 },
  { id: 'u6',  username: 'deepika',    password: 'user123',   role: 'user',        name: 'Deepika Nair',  userId: 6 },
  { id: 'u7',  username: 'suresh',     password: 'user123',   role: 'user',        name: 'Suresh Pillai', userId: 7 },
  { id: 'u8',  username: 'kavita',     password: 'user123',   role: 'user',        name: 'Kavita Singh',  userId: 8 },
  { id: 'u9',  username: 'ravi',       password: 'user123',   role: 'user',        name: 'Ravi Shankar',  userId: 9 },
  { id: 'u10', username: 'meena',      password: 'user123',   role: 'user',        name: 'Meena Iyer',    userId: 10 },
];

// @POST /api/auth/login
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

    const account = DEMO_ACCOUNTS.find(a => a.username === username.toLowerCase().trim());
    if (!account || account.password !== password) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { id: account.id, role: account.role, name: account.name, userId: account.userId },
      process.env.JWT_SECRET || 'carcart_secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      token,
      role: account.role,
      name: account.name,
      userId: account.userId,
      loginAt: IST(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user, timestamp: IST() });
};

module.exports = { login, getMe };
