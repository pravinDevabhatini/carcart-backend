const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
  carId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  userId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:  { type: Number, required: true },
  status:  { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  // Approval window
  requestedAt:  { type: String },
  expiresAt:    { type: String },  // 5 hours from request
  approvedAt:   { type: String },
  approvedById: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectedAt:   { type: String },
  rejectionNote: { type: String },
  // Type
  assignmentType: { type: String, enum: ['admin_assigned','auto_distributed','self_invest'], default: 'admin_assigned' },
}, { timestamps: true });

module.exports = mongoose.model('Investment', investmentSchema);
