const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  refId:    { type: String, required: true, unique: true, trim: true },
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  mobile:   { type: String, required: true, trim: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['superadmin','admin','accountant','user'], default: 'user' },
  status:   { type: String, enum: ['active','disabled'], default: 'active' },
  group:    { type: String, trim: true },
  // Bank details
  bankName:      { type: String, trim: true },
  accountNumber: { type: String, trim: true },
  ifsc:          { type: String, trim: true },
  branch:        { type: String, trim: true },
  // KYC
  pan:    { type: String, trim: true },
  aadhar: { type: String, trim: true },
  address: { type: String, trim: true },
  panImage:    { type: String },  // file path
  aadharImage: { type: String },  // file path
  // Notifications
  whatsappOptIn: { type: Boolean, default: false },
  whatsappNumber: { type: String, trim: true },
  // Wallet
  depositBalance: { type: Number, default: 0 },
  joinedDate: { type: String },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

// Never return password in JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
