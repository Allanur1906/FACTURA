import { pool } from '../config/db.js';
import path from 'path';
import Tesseract, { createWorker } from 'tesseract.js'; // ✅ imported at top

// Create one worker globally (faster, reused)
let worker;
async function getWorker() {
  if (!worker) {
    worker = await createWorker('eng+ron'); // load both English and Romanian
  }
  return worker;
}

function extractCompanyAndDate(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  let company = '';
  for (const ln of lines) {
    if (/^[A-Z0-9\-\s\.\&'"]{5,}$/.test(ln) && !/TOTAL|SUMA|TVA|RON|LEI|BON|FACT/.test(ln)) {
      company = ln;
      break;
    }
  }
  const dateMatch = text.match(/(\d{2}[\.\/\-]\d{2}[\.\/\-]\d{4}|\d{4}[\.\/\-]\d{2}[\.\/\-]\d{2})/);
  let date_doc = null;
  if (dateMatch) {
    const raw = dateMatch[0].replace(/[\/]/g, '-').replace(/\./g, '-');
    const parts = raw.split('-');
    if (parts[0].length === 4) {
      date_doc = parts.join('-');
    } else {
      date_doc = `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
  }
  return { company, date_doc };
}

export async function ocrUpload(req, res) {
  try {
    const imagePath = req.file.path;
    const worker = await getWorker();

    const { data: { text } } = await worker.recognize(imagePath);
    const { company, date_doc } = extractCompanyAndDate(text.toUpperCase());

    res.json({
      ok: true,
      file: path.basename(imagePath),
      extracted: { company, date_doc }
    });
  } catch (err) {
    console.error('OCR error:', err);
    res.status(500).json({ ok: false, error: 'OCR failed' });
  }
}

export async function submitExpense(req, res) {
  const {
    company, date_doc, date_paid, method, sum, explanation, bon_nr, invoice_nr, fiscal
  } = req.body;
  const responsible = req.session.user?.username || 'Unknown';
  const numericSum = parseFloat(sum || 0);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [balsRows] = await conn.query('SELECT cash_balance, bank_balance FROM balances WHERE id=1 FOR UPDATE');
    let { cash_balance, bank_balance } = balsRows[0];
    if (method === 'Cash') {
      cash_balance = (Number(cash_balance) - numericSum).toFixed(2);
    } else {
      bank_balance = (Number(bank_balance) - numericSum).toFixed(2);
    }
    await conn.query('UPDATE balances SET cash_balance=?, bank_balance=? WHERE id=1', [cash_balance, bank_balance]);

    const image_path = req.body.file ? `/uploads/${req.body.file}` : null;
    const spent = numericSum;
    const cash = method === 'Cash' ? numericSum : 0;
    const bank = method === 'Card' ? numericSum : 0;

    const [result] = await conn.query(`
      INSERT INTO expenses 
      (sent, purchaser, company, date_doc, date_paid, fiscal, bon_nr, invoice_nr, cash, bank, spent, method, cash_balance, bank_balance, responsible, explanation, image_path, link)
      VALUES (0, 'DESA ENG', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PDF')
    `, [
      company || null,
      date_doc || null,
      date_paid || date_doc || null,
      fiscal ? 1 : 0,
      bon_nr || null,
      invoice_nr || null,
      cash, bank, spent, method, cash_balance, bank_balance, responsible, explanation || null,
      image_path
    ]);

    await conn.commit();
    res.json({ ok: true, id: result.insertId });
  } catch (err) {
    await conn.rollback();
    console.error('Save error:', err);
    res.status(500).json({ ok: false, error: 'Save failed' });
  } finally {
    conn.release();
  }
}

export async function getRecords(req, res) {
  const [rows] = await pool.query('SELECT * FROM expenses ORDER BY created_at DESC LIMIT 500');
  res.json({ ok: true, records: rows });
}
// -------- API: PATCH /api/expenses/:id  (inline Excel-style edits) --------
export async function updateField(req, res) {
  try {
    const id = Number(req.params.id);
    const { field, value } = req.body;

    // defensive whitelist of editable fields
    const editable = new Set([
      'sent', 'purchaser', 'company', 'date_doc', 'date_paid', 'fiscal',
      'bon_nr', 'invoice_nr', 'cash', 'bank', 'spent', 'method',
      'cash_balance', 'bank_balance', 'responsible', 'explanation', 'class', 'code', 'link'
    ]);
    if (!editable.has(field)) {
      return res.status(400).json({ ok: false, error: 'Field not editable' });
    }

    await pool.query('UPDATE expenses SET ?? = ? WHERE id = ?', [field, value, id]);
    res.json({ ok: true });
  } catch (err) {
    console.error('Update field error:', err);
    res.status(500).json({ ok: false, error: 'Update failed' });
  }
}