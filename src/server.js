const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
app.set('trust proxy', true);


// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: [
    'https://investor.loanmarthyd.com',
    'https://carcart-backend.onrender.com'
  ],
  methods: ['GET','POST','PUT','PATCH','DELETE'],
  allowedHeaders: ['Content-Type','Authorization']
}));


// app.use(cors({ origin: '*', methods: ['GET','POST','PUT','PATCH','DELETE'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  const moment = require('moment-timezone');
  res.json({ status: 'OK', server: 'Car Cart Partners API', time: moment().tz('Asia/Kolkata').format('DD MMM YYYY hh:mm:ss A IST') });
});

// API Routes
app.use('/api/auth',        require('./routes/authRoutes'));
app.use('/api/users',       require('./routes/userRoutes'));
app.use('/api/cars',        require('./routes/carRoutes'));
app.use('/api/deposits',    require('./routes/depositRoutes'));
app.use('/api/investments', require('./routes/investmentRoutes'));
app.use('/api/reports',     require('./routes/reportRoutes'));
app.use('/api/groups',      require('./routes/groupRoutes'));
app.use('/api/whatsapp',    require('./routes/whatsappRoutes'));

// 404
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
  error: process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message
});
});

const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Car Cart API running on http://localhost:${PORT}`));
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


module.exports = app;
