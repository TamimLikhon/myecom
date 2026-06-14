import { find, findById, create, findByIdAndDelete } from '../models/inventoryModel';
import { object, string, number } from 'joi';

const inventoryCreateSchema = object({
	productId: string().required(),
	categoryId: string().required(),
	productName: string().min(2).max(100).required(),
	imageUrl: string().allow('').optional(),
	price: number().min(0).required(),
	quantity: number().min(0).required(),
});

const inventoryUpdateSchema = object({
	productName: string().min(2).max(100).required(),
	imageUrl: string().allow('').optional(),
	price: number().min(0).required(),
	quantity: number().min(0).required(),
});

async function getAllInventory(req, res) {
	try {
		const inventory = await find().sort({ createdAt: -1 });
		res.status(200).json({ success: true, data: inventory });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function singleInventory(req, res) {
	const _id = req.params.id;
	try {
		const item = await findById(_id);
		if (!item) {
			return res.status(404).json({ success: false, message: 'Inventory item not found' });
		}
		res.status(200).json({ success: true, data: item });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function createInventory(req, res) {
	const { productId, categoryId, productName, imageUrl, price, quantity } = req.body;
	try {
		const { error } = inventoryCreateSchema.validate({ productId, categoryId, productName, imageUrl, price, quantity });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const result = await create({ productId, categoryId, productName, imageUrl, price, quantity, updatedBy: req.user.userId });
		res.status(201).json({ success: true, message: 'created', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function updateInventory(req, res) {
	const { productName, imageUrl, price, quantity } = req.body;
	try {
		const { error } = inventoryUpdateSchema.validate({ productName, imageUrl, price, quantity });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const _id = req.params.id;
		const existingItem = await findById(_id);
		if (!existingItem) {
			return res.status(404).json({ success: false, message: 'Inventory item not found' });
		}

		existingItem.productName = productName;
		if (imageUrl) existingItem.imageUrl = imageUrl;
		existingItem.price = price;
		existingItem.quantity = quantity;
		existingItem.updatedBy = req.user.userId;

		const result = await existingItem.save();
		res.status(200).json({ success: true, message: 'updated', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function deleteInventory(req, res) {
	const _id = req.params.id;
	try {
		const existingItem = await findById(_id);
		if (!existingItem) {
			return res.status(404).json({ success: false, message: 'Inventory item not found' });
		}

		await findByIdAndDelete(_id);
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export default { getAllInventory, singleInventory, createInventory, updateInventory, deleteInventory };
