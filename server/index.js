import 'dotenv/config';
import express, { json, urlencoded } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';

import authRouter from './routers/authRouter.js';
import productsRouter from './routers/productsRouter.js';
import categoryRouter from './routers/categoryRouter.js';
import inventoryRouter from './routers/inventoryRouter.js';
import salesRouter from './routers/salesRouter.js';
import revenueRouter from './routers/revenueRouter.js';
import cartRouter from './routers/cartRouter.js';
import compareRouter from './routers/compareRouter.js';
import subcategoryRouter from './routers/subcategoryRouter.js';
import offerRouter from './routers/offerRouter.js';
import trendingRouter from './routers/trendingRouter.js';
import adminRouter from './routers/adminRouter.js';
import uploadRouter from './routers/uploadRouter.js';

const app = express();
app.use(cors({
	origin: process.env.FRONTEND_URL || 'http://localhost:3000',
	credentials: true,
	allowedHeaders: ['Content-Type', 'Authorization'],
	exposedHeaders: ['Content-Type', 'Authorization'],
	methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
}));
app.use(helmet());
app.use(cookieParser());
app.use(json());
app.use(urlencoded({ extended: true }));

mongoose.connect(process.env.MONGODB_URI)
	.then(() => {
		console.log('Database connected');
	})
	.catch((err) => {
		console.log(err);
	});

app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/subcategories', subcategoryRouter);
app.use('/api/cart', cartRouter);
app.use('/api/compare', compareRouter);
app.use('/api/trending', trendingRouter);
app.use('/api/admin', adminRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/offers', offerRouter);
app.use('/api/sales', salesRouter);
app.use('/api/revenue', revenueRouter);
app.use('/api/upload', uploadRouter);
app.get('/', (req, res) => {
	res.json({ message: 'Hello from the server' });
});

app.listen(process.env.PORT, () => {
	console.log('listening...');
});
