import Sales from '../models/salesModel.js';
import Inventory from '../models/inventoryModel.js';
import Joi from 'joi';

const saleCreateSchema = Joi.object({
	buyerName: Joi.string().min(2).max(100).required(),
	buyernumber: Joi.string().required(),
	productId: Joi.string().required(),
	quantity: Joi.number().min(1).required(),
	price: Joi.number().min(0).required(),
});

const batchCheckoutSchema = Joi.object({
	buyerName: Joi.string().min(2).max(100).required(),
	buyernumber: Joi.string().required(),
	buyerAddress: Joi.string().min(2).max(500).optional().allow(''),
	items: Joi.array()
		.items(
			Joi.object({
				productId: Joi.string().required(),
				quantity: Joi.number().min(1).required(),
				price: Joi.number().min(0).required(),
			})
		)
		.min(1)
		.required(),
});

export async function getAllSales(req, res) {
	try {
		const sales = await Sales.find()
			.sort({ createdAt: -1 })
			.populate('productId', 'productName imageUrl price')
			.populate('checkoutby', 'name email');
		res.status(200).json({ success: true, data: sales });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function singleSale(req, res) {
	const _id = req.params.id;
	try {
		const sale = await Sales.findById(_id)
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

export async function createSale(req, res) {
	const { buyerName, buyernumber, productId, quantity, price } = req.body;
	try {
		const { error } = saleCreateSchema.validate({ buyerName, buyernumber, productId, quantity, price });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const inventoryItem = await Inventory.findById(productId);
		if (!inventoryItem) {
			return res.status(404).json({ success: false, message: 'Product not found in inventory' });
		}

		if (inventoryItem.quantity < quantity) {
			return res.status(400).json({ success: false, message: 'Insufficient stock' });
		}

		await Inventory.findByIdAndUpdate(productId, { $inc: { quantity: -quantity } });

		const result = await Sales.create({ buyerName, buyernumber, productId, quantity, price, checkoutby: req.user.userId });
		res.status(201).json({ success: true, message: 'Sale created', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function batchCheckout(req, res) {
	const { buyerName, buyernumber, buyerAddress, items } = req.body;
	try {
		const { error } = batchCheckoutSchema.validate({ buyerName, buyernumber, buyerAddress, items });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const transactionId =
			Date.now().toString(36) + Math.random().toString(36).substring(2, 8);

		for (const item of items) {
			const product = await Inventory.findById(item.productId);
			if (!product) {
				return res.status(404).json({ success: false, message: `Product not found: ${item.productId}` });
			}
			if (product.quantity < item.quantity) {
				return res.status(400).json({ success: false, message: `Insufficient stock for "${product.productName}"` });
			}

			await Inventory.findByIdAndUpdate(item.productId, {
				$inc: { quantity: -item.quantity },
			});

			await Sales.create({
				buyerName,
				buyernumber,
				buyerAddress,
				productId: item.productId,
				quantity: item.quantity,
				price: item.price,
				checkoutby: req.user.userId,
				transactionId,
			});
		}

		res.status(201).json({ success: true, transactionId });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getSalesByTransaction(req, res) {
	const { transactionId } = req.params;
	try {
		const sales = await Sales.find({ transactionId })
			.populate('productId', 'productName imageUrl price')
			.populate('checkoutby', 'name email');
		res.status(200).json({ success: true, data: sales });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function deleteSale(req, res) {
	const _id = req.params.id;
	try {
		const existingSale = await Sales.findById(_id);
		if (!existingSale) {
			return res.status(404).json({ success: false, message: 'Sale not found' });
		}

		await Inventory.findByIdAndUpdate(existingSale.productId, { $inc: { quantity: existingSale.quantity } });

		await Sales.findByIdAndDelete(_id);
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
