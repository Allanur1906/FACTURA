# ExpenseOCR App

Smart expense capture app with OCR (Tesseract.js), image upload, and MySQL storage.

## 1) Prerequisites
- Node.js 18+
- MySQL 8+
- (Optional) `nodemon` installed globally for dev convenience

## 2) Setup
```bash
# unzip, then:
cd expense-ocr-app
cp .env.example .env
# edit .env if needed (DB_USER=root, DB_PASSWORD=0000)
npm install
npm run db:init
npm run dev
# open http://localhost:3000
```

## 3) Routes
**Pages**
- `GET /` — Home (balances + quick actions)
- `GET /add` — Upload image, OCR, fill form, submit
- `GET /records` — View database table

**API**
- `POST /api/upload` — Upload image (`image`) and run OCR. Returns `{ file, extracted:{company,date_doc} }`
- `POST /api/submit` — Save expense, update balances (body: `company,date_doc,date_paid,method,sum,explanation,bon_nr,invoice_nr,fiscal,file`)
- `GET /api/records` — JSON list of latest records

**Static**
- `/uploads/<filename>` — Access uploaded images
- `/public/*` — CSS/JS

## 4) Database
- `sql/schema.sql` defines the schema (`expenses`, `balances`).
- Running `npm run db:init` executes schema on your DB (from `.env`).

## 5) Notes
- Username is mocked via session as `Arif Veli`. Replace with real auth if needed.
- The running balances are stored per row for easy export like in Excel.
- Tesseract extraction is heuristic; you can tune the regex in `src/controllers/expenseController.js`.
