const mongoose = require('mongoose');

const depositSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:      { type: Number, required: true },
  type:        { type: String, enum: ['credit','debit'], required: true },
  note:        { type: String, trim: true },
  proofUrl:    { type: String },   // uploaded receipt/screenshot
  proofName:   { type: String },
  // Timestamps
  transactionDate: { type: String },  // IST formatted
  // Audit
  createdBy:   { type: String },
  createdById: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Deposit', depositSchema);
