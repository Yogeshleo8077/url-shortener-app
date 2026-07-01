import crypto from 'crypto';
import Url from '../models/url.model.js';
import { redisClient } from '../config/redis.js';

// URL Regex for validation
const isValidUrl = (urlString) => {
    try {
        new URL(urlString);
        return true;
    } catch (e) {
        return false;
    }
};

export const shortenUrl = async (req, res) => {
    const { originalUrl } = req.body;
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

    if (!isValidUrl(originalUrl)) {
        return res.status(400).json({ error: 'Invalid URL format' });
    }

    try {
        // 1. Check if URL is already in Redis cache
        const cachedUrl = await redisClient.get(originalUrl);
        if (cachedUrl) {
            return res.json(JSON.parse(cachedUrl));
        }

        // 2. Check if URL is in MongoDB
        let urlDoc = await Url.findOne({ originalUrl });
        if (urlDoc) {
            // Cache it in Redis for future
            await redisClient.set(originalUrl, JSON.stringify(urlDoc), { EX: 3600 }); // Expires in 1 hour
            return res.json(urlDoc);
        }

        // 3. Generate a new short code
        const shortCode = crypto.randomBytes(4).toString('hex'); // e.g., 'a1b2c3d4'

        // 4. Save to MongoDB
        urlDoc = new Url({
            originalUrl,
            shortCode
        });
        await urlDoc.save();

        // 5. Cache in Redis
        await redisClient.set(originalUrl, JSON.stringify(urlDoc), { EX: 3600 }); // by original URL
        await redisClient.set(shortCode, originalUrl, { EX: 86400 }); // by short code (24 hours)

        res.json(urlDoc);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

export const redirectUrl = async (req, res) => {
    const { shortCode } = req.params;

    try {
        // 1. Check Redis cache first (Fastest)
        const cachedOriginalUrl = await redisClient.get(shortCode);
        if (cachedOriginalUrl) {
            // Can increment clicks here optionally (async, non-blocking)
            Url.updateOne({ shortCode }, { $inc: { clicks: 1 } }).exec();
            return res.redirect(cachedOriginalUrl);
        }

        // 2. If not in cache, check MongoDB
        const urlDoc = await Url.findOne({ shortCode });
        if (urlDoc) {
            // Cache it for future visits
            await redisClient.set(shortCode, urlDoc.originalUrl, { EX: 86400 }); // 24 hours

            // Increment clicks atomically to prevent race conditions
            await Url.updateOne({ shortCode }, { $inc: { clicks: 1 } });

            return res.redirect(urlDoc.originalUrl);
        }

        // 3. URL not found
        res.status(404).json({ error: 'URL not found' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};
