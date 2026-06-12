import { createPostSchema } from '../middlewares/validator';
import { find, findOne, create, deleteOne } from '../models/postsModel';


export async function singleProduct(req, res) {
	const { _id } = req.query;

	try {
		const existingProduct = await findOne({ _id }).populate({
			path: 'userId',
			select: 'email',
		});
		if (!existingProduct) {
			return res
				.status(404)
				.json({ success: false, message: 'Post unavailable' });
		}
		res
			.status(200)
			.json({ success: true, message: 'single product', data: existingProduct });
	} catch (error) {
		console.log(error);
	}
}

export async function createProduct(req, res) {
	const { title, description, category, imageUrl, price} = req.body;
	const { userId } = req.user;
	try {
		const { error, value } = createPostSchema.validate({
			title,
			description,
			userId,
			catgegory,
			imageUrl,
			price
		});
		if (error) {
			return res
				.status(401)
				.json({ success: false, message: error.details[0].message });
		}

		const result = await create({
			title,
			description,
			userId,
			catgegory,
			imageUrl,
			price
		});
		res.status(201).json({ success: true, message: 'created', data: result });
	} catch (error) {
		console.log(error);
	}
}

export async function updatePost(req, res) {
	const { _id } = req.query;
	const { title, description, category, imageUrl, price} = req.body;
	const { userId } = req.user;
	try {
		const { error, value } = createPostSchema.validate({
			title,
			description,
			userId,
			category, 
			imageUrl, 
			price
		});
		if (error) {
			return res
				.status(401)
				.json({ success: false, message: error.details[0].message });
		}
		const existingProduct = await findOne({ _id });
		if (!existingProduct) {
			return res
				.status(404)
				.json({ success: false, message: 'Product unavailable' });
		}
		if (existingProduct.userId.toString() !== userId) {
			return res.status(403).json({ success: false, message: 'Unauthorized' });
		}
		existingProduct.title = title;
		existingProduct.description = description;

		const result = await existingProduct.save();
		res.status(200).json({ success: true, message: 'Updated', data: result });
	} catch (error) {
		console.log(error);
	}
}

export async function deleteProduct(req, res) {
	const { _id } = req.query;

	const { userId } = req.user;
	try {
		const existingProduct = await findOne({ _id });
		if (!existingProduct) {
			return res
				.status(404)
				.json({ success: false, message: 'Product already unavailable' });
		}
		if (existingProduct.userId.toString() !== userId) {
			return res.status(403).json({ success: false, message: 'Unauthorized' });
		}

		await deleteOne({ _id });
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
	}
}
