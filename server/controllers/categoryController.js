import { find, findById, create, findByIdAndDelete } from '../models/categoryModel';
import { object, string } from 'joi';

const categorySchema = object({
	name: string().min(2).max(60).required(),
	description: string().min(3).max(600).required(),
	imageUrl: string().required(),
});

const categoryUpdateSchema = object({
	name: string().min(2).max(60).required(),
	description: string().min(3).max(600).required(),
	imageUrl: string().allow('').optional(),
});

async function getAllCategories(req, res) {
	try {
		const categories = await find().sort({ createdAt: -1 });
		res.status(200).json({ success: true, data: categories });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function singleCategory(req, res) {
	const _id = req.params.id;
	try {
		const category = await findById(_id);
		if (!category) {
			return res.status(404).json({ success: false, message: 'Category not found' });
		}
		res.status(200).json({ success: true, data: category });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function createCategory(req, res) {
	const { name, description, imageUrl } = req.body;
	try {
		const { error } = categorySchema.validate({ name, description, imageUrl });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const result = await create({ name, description, imageUrl });
		res.status(201).json({ success: true, message: 'created', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function updateCategory(req, res) {
	const { name, description, imageUrl } = req.body;
	try {
		const { error } = categoryUpdateSchema.validate({ name, description, imageUrl });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const _id = req.params.id;
		const existingCategory = await findById(_id);
		if (!existingCategory) {
			return res.status(404).json({ success: false, message: 'Category not found' });
		}

		existingCategory.name = name;
		existingCategory.description = description;
		if (imageUrl) existingCategory.imageUrl = imageUrl;

		const result = await existingCategory.save();
		res.status(200).json({ success: true, message: 'updated', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function deleteCategory(req, res) {
	const _id = req.params.id;
	try {
		const existingCategory = await findById(_id);
		if (!existingCategory) {
			return res.status(404).json({ success: false, message: 'Category not found' });
		}

		await findByIdAndDelete(_id);
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export default { getAllCategories, singleCategory, createCategory, updateCategory, deleteCategory };
