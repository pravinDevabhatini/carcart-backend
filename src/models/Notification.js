const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  type:       { type: String, enum: ['whatsapp','system'], default: 'whatsapp' },
  template:   { type: String },
  message:    { type: String, required: true },
  sentTo:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  sentToDesc: { type: String },  // e.g. "All Partners (10)"
  status:     { type: String, enum: ['sent','delivered','failed','pending'], default: 'pending' },
  sentAt:     { type: String },
  sentById:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sentByName: { type: String },
  // WhatsApp specific
  waMessageId: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
