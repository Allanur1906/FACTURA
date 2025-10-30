import { pool } from '../config/db.js';

export async function homePage(req, res){
  const [rows] = await pool.query('SELECT cash_balance, bank_balance FROM balances WHERE id=1');
  const balances = rows[0] || { cash_balance: 0, bank_balance: 0 };
  res.render('home', { user: req.session.user, balances });
}

export async function listRecordsPage(req, res){
  const [rows] = await pool.query('SELECT * FROM expenses ORDER BY created_at DESC LIMIT 200');
  res.render('records', { records: rows });
}

export async function addPage(req, res){
  res.render('add', { user: req.session.user });
}
