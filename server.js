import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import methodOverride from 'method-override';
import path from 'path';
import expressLayouts from 'express-ejs-layouts';
import { fileURLToPath } from 'url';
import indexRouter from './src/routes/index.js';
import apiRouter from './src/routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ===== EJS + Layout setup =====
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');
// ==============================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ===== Session Setup =====
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev_secret',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 1000 * 60 * 60 * 8 }
}));

// ===== Fake Login (for now) =====
app.use((req, res, next) => {
  if (!req.session.user) {
    req.session.user = { username: 'Arif Veli' }; // you can change this
  }
  next();
});

// ===== Routes =====
app.use('/', indexRouter);
app.use('/api', apiRouter);

// ===== Start Server =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));