const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const carPhotosDir = path.join(uploadDir, 'car-photos');
const docsDir = path.join(uploadDir, 'documents');
const proofsDir = path.join(uploadDir, 'proofs');
[carPhotosDir, docsDir, proofsDir].forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

// Storage for car photos
const carPhotoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, carPhotosDir),
  filename: (req, file, cb) => cb(null, `car_${req.params.id}_${Date.now()}${path.extname(file.originalname)}`),
});

// Storage for documents (purchase docs, service docs)
const docStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, docsDir),
  filename: (req, file, cb) => cb(null, `doc_${req.params.id}_${Date.now()}${path.extname(file.originalname)}`),
});

// Storage for deposit proofs
const proofStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, proofsDir),
  filename: (req, file, cb) => cb(null, `proof_${Date.now()}${path.extname(file.originalname)}`),
});

// File filter for images
const imageFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else cb(new Error('Only image files are allowed'));
};

// File filter for docs (image or PDF)
const docFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|pdf/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  if (ext) cb(null, true);
  else cb(new Error('Only image or PDF files are allowed'));
};

// Upload car photos (max 5)
const uploadCarPhotos = multer({
  storage: carPhotoStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
}).array('photos', 5);

// Upload single document
const uploadDoc = multer({
  storage: docStorage,
  fileFilter: docFilter,
  limits: { fileSize: 20 * 1024 * 1024 },
}).single('doc');

// Upload deposit proof
const uploadProof = multer({
  storage: proofStorage,
  fileFilter: docFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
}).single('proof');

module.exports = { uploadCarPhotos, uploadDoc, uploadProof };
