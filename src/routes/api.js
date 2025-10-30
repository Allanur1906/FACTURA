import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { ocrUpload, submitExpense, getRecords, updateField } from '../controllers/expenseController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// -------- Multer storage (ensure /uploads exists) --------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, unique + ext);
  }
});
const upload = multer({ storage });

const router = express.Router();

router.post('/upload', upload.single('image'), ocrUpload);
router.post('/submit', submitExpense);
router.get('/records', getRecords);

// NEW: inline edit endpoint for Excel-like table
router.patch('/expenses/:id', updateField);

export default router;