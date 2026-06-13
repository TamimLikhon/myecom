import { find, findById, create, findByIdAndDelete } from '../models/salesModel';
import { findById as findInventoryById, findByIdAndUpdate } from '../models/inventoryModel';
import { object, string, number } from 'joi';

const saleCreateSchema = object({
	buyerName: string().min(2).max(100).required(),
	buyernumber: number().required(),
	productId: string().required(),
	quantity: number().min(1).required(),
	price: number().min(0).required(),
	checkoutby: string().required(),
});

async function getAllSales(req, res) {
	try {
		const sales = await find()
			.sort({ createdAt: -1 })
			.populate('productId', 'productName imageUrl price')
			.populate('checkoutby', 'name email');
		res.status(200).json({ success: true, data: sales });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function singleSale(req, res) {
	const _id = req.params.id;
	try {
		const sale = await findById(_id)
			.populate('productId', 'productName imageUrl price')
			.populate('checkoutby', 'name email');
		if (!sale) {
			return res.status(404).json({ success: false, message: 'Sale not found' });
		}
		res.status(200).json({ success: true, data: sale });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function createSale(req, res) {
	const { buyerName, buyernumber, productId, quantity, price, checkoutby } = req.body;
	try {
		const { error } = saleCreateSchema.validate({ buyerName, buyernumber, productId, quantity, price, checkoutby });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const inventoryItem = await findInventoryById(productId);
		if (!inventoryItem) {
			return res.status(404).json({ success: false, message: 'Product not found in inventory' });
		}

		if (inventoryItem.quantity < quantity) {
			return res.status(400).json({ success: false, message: 'Insufficient stock' });
		}

		await findByIdAndUpdate(productId, { $inc: { quantity: -quantity } });

		const result = await create({ buyerName, buyernumber, productId, quantity, price, checkoutby });
		res.status(201).json({ success: true, message: 'Sale created', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function deleteSale(req, res) {
	const _id = req.params.id;
	try {
		const existingSale = await findById(_id);
		if (!existingSale) {
			return res.status(404).json({ success: false, message: 'Sale not found' });
		}

		await findByIdAndUpdate(existingSale.productId, { $inc: { quantity: existingSale.quantity } });

		await findByIdAndDelete(_id);
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export default { getAllSales, singleSale, createSale, deleteSale };
