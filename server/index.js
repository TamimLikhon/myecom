import express, { json, urlencoded } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connect } from 'mongoose';

import authRouter from './routers/authRouter';
import productsRouter from './routers/productsRouter';
import categoryRouter from './routers/categoryRouter';
import inventoryRouter from './routers/inventoryRouter';
import salesRouter from './routers/salesRouter';
import revenueRouter from './routers/revenueRouter';
import cartRouter from './routers/cartRouter';
import compareRouter from './routers/compareRouter';

const app = express();
app.use(cors());
app.use(helmet());
app.use(cookieParser());
app.use(json());
app.use(urlencoded({ extended: true }));

connect(process.env.MONGODB_URI)
	.then(() => {
		console.log('Database connected');
	})
	.catch((err) => {
		console.log(err);
	});

app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/sales', salesRouter);
app.use('/api/revenue', revenueRouter);
app.use('/api/cart', cartRouter);
app.use('/api/compare', compareRouter);
app.get('/', (req, res) => {
	res.json({ message: 'Hello from the server' });
});

app.listen(process.env.PORT, () => {
	console.log('listening...');
});
