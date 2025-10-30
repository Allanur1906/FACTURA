import express from 'express';
import { listRecordsPage, homePage, addPage } from '../controllers/pages.js';

const router = express.Router();

router.get('/', homePage);
router.get('/records', listRecordsPage);
router.get('/add', addPage);

export default router;
