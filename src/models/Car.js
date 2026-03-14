const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  url: String,
  filename: String,
  uploadedAt: String,
  uploadedBy: String,
});

const docSchema = new mongoose.Schema({
  url: String,
  filename: String,
  docType: { type: String, enum: ['purchase','service','rc','insurance','other'] },
  uploadedAt: String,
  uploadedBy: String,
});

const investorSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:    { type: Number, required: true },
  approvedAt: String,
  approvedBy: String,
});

const carSchema = new mongoose.Schema({
  make:    { type: String, required: true, trim: true },
  model:   { type: String, required: true, trim: true },
  year:    { type: String, required: true },
  variant: { type: String, trim: true },
  transmission: { type: String, enum: ['Manual','Automatic','CVT','AMT'], trim: true },
  fuelType: { type: String, enum: ['Petrol','Diesel','Electric','Hybrid','CNG'], trim: true },
  // Costs
  purchasePrice:  { type: Number, required: true },
  serviceCharges: { type: Number, default: 0 },
  totalCost:      { type: Number },  // auto-calculated
  // Dealer
  dealerName:    { type: String, trim: true },
  dealerContact: { type: String, trim: true },
  showDealerToPartners: { type: Boolean, default: false },
  // Group
  group: { type: String, required: true, trim: true },
  // Status
  status: { type: String, enum: ['available','sold','pending'], default: 'available' },
  // Sale
  soldPrice:   { type: Number },
  soldDate:    { type: String },
  buyerName:   { type: String, trim: true },
  buyerContact: { type: String, trim: true },
  showBuyerToPartners: { type: Boolean, default: false },
  // Profit breakdown (auto-calculated on sale)
  grossProfit:      { type: Number },
  platformMargin:   { type: Number },
  distributableAmt: { type: Number },
  // Investors
  investors: [investorSchema],
  // Media
  photos: [photoSchema],
  documents: [docSchema],
  // Purchase date
  purchaseDate: { type: String },
  // Audit
  createdBy:  { type: String },
  updatedBy:  { type: String },
  updatedAt:  { type: String },
}, { timestamps: true });

// Auto-calculate totalCost before save
carSchema.pre('save', function (next) {
  this.totalCost = (this.purchasePrice || 0) + (this.serviceCharges || 0);
  if (this.soldPrice) {
    this.grossProfit = this.soldPrice - this.totalCost;
    this.platformMargin = Math.round(this.soldPrice * 0.025);
    this.distributableAmt = this.grossProfit - this.platformMargin;
  }
  next();
});

module.exports = mongoose.model('Car', carSchema);
