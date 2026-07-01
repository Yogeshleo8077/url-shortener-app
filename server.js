import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import { connectRedis } from './config/redis.js';
import urlRoutes from './routes/url.routes.js';

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
    origin: "https://url-shortener-app-indol-iota.vercel.app"
}));

// Routes
app.use('/', urlRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();
    await connectRedis();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();
