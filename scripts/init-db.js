import 'dotenv/config';
import { pool } from '../src/config/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main(){
  try{
    const sql = fs.readFileSync(path.join(__dirname, '../sql/schema.sql'),'utf-8');
    const statements = sql.split(/;\s*$/m).filter(s=>s.trim().length);
    for (const stmt of statements){
      await pool.query(stmt);
    }
    console.log('Database initialized.');
    process.exit(0);
  }catch(err){
    console.error('Init error:', err);
    process.exit(1);
  }
}
main();
