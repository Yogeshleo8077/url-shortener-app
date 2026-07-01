import express from 'express';
import { shortenUrl, redirectUrl } from '../controllers/url.controller.js';

const router = express.Router();

// Route to shorten a URL
router.post('/api/shorten', shortenUrl);

// Route to redirect to the original URL
router.get('/:shortCode', redirectUrl);

export default router;
