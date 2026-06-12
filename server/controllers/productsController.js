import { find, findOne, create, deleteOne } from '../models/productsModel';
import { object, string, array, number } from 'joi';

const createProductSchema = object({
	title: string().min(3).max(60).required(),
	description: string().min(3).max(600).required(),
	userId: string().required(),
	category: string().min(3).max(60).required(),
	imageUrl: array().items(string()).min(1).required(),
	price: number().min(0).max(1000000).required(),
});

async function getAllProducts(req, res) {
	try {
		const page = parseInt(req.query.page) || 1;
		const limit = 10;
		const skip = (page - 1) * limit;

		const products = await find()
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(limit);

		res.status(200).json({ success: true, products });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function singleProduct(req, res) {
	const _id = req.params.id;
	try {
		const existingProduct = await findOne({ _id }).populate({
			path: 'userId',
			select: 'email',
		});
		if (!existingProduct) {
			return res.status(404).json({ success: false, message: 'Product unavailable' });
		}
		res.status(200).json({ success: true, message: 'single product', data: existingProduct });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function createProduct(req, res) {
	const { title, description, category, imageUrl, price } = req.body;
	const { userId } = req.user;
	try {
		const { error } = createProductSchema.validate({
			title, description, userId, category, imageUrl, price,
		});
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const result = await create({ title, description, userId, category, imageUrl, price });
		res.status(201).json({ success: true, message: 'created', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function updateProduct(req, res) {
	const { _id } = req.params;
	const { title, description, category, imageUrl, price } = req.body;
	const { userId } = req.user;
	try {
		const { error } = createProductSchema.validate({
			title, description, userId, category, imageUrl, price,
		});
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const existingProduct = await findOne({ _id });
		if (!existingProduct) {
			return res.status(404).json({ success: false, message: 'Product unavailable' });
		}
		if (existingProduct.userId.toString() !== userId) {
			return res.status(403).json({ success: false, message: 'Unauthorized' });
		}

		existingProduct.title = title;
		existingProduct.description = description;
		existingProduct.category = category;
		existingProduct.imageUrl = imageUrl;
		existingProduct.price = price;

		const result = await existingProduct.save();
		res.status(200).json({ success: true, message: 'Updated', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function deleteProduct(req, res) {
	const _id = req.params.id;
	const { userId } = req.user;
	try {
		const existingProduct = await findOne({ _id });
		if (!existingProduct) {
			return res.status(404).json({ success: false, message: 'Product already unavailable' });
		}
		if (existingProduct.userId.toString() !== userId) {
			return res.status(403).json({ success: false, message: 'Unauthorized' });
		}

		await deleteOne({ _id });
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export default { getAllProducts, singleProduct, createProduct, updateProduct, deleteProduct };
