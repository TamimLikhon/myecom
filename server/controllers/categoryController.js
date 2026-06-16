import Category from '../models/categoryModel.js';
import Joi from 'joi';

const categorySchema = Joi.object({
	name: Joi.string().min(2).max(60).required(),
	description: Joi.string().min(3).max(600).required(),
	imageUrl: Joi.string().required(),
});

const categoryUpdateSchema = Joi.object({
	name: Joi.string().min(2).max(60).required(),
	description: Joi.string().min(3).max(600).required(),
	imageUrl: Joi.string().allow('').optional(),
});

export async function getAllCategories(req, res) {
	try {
		const categories = await Category.find().sort({ createdAt: -1 });
		res.status(200).json({ success: true, data: categories });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function singleCategory(req, res) {
	const _id = req.params.id;
	try {
		const category = await Category.findById(_id);
		if (!category) {
			return res.status(404).json({ success: false, message: 'Category not found' });
		}
		res.status(200).json({ success: true, data: category });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function createCategory(req, res) {
	const { name, description, imageUrl } = req.body;
	try {
		const { error } = categorySchema.validate({ name, description, imageUrl });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const result = await Category.create({ name, description, imageUrl });
		res.status(201).json({ success: true, message: 'created', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function updateCategory(req, res) {
	const { name, description, imageUrl } = req.body;
	try {
		const { error } = categoryUpdateSchema.validate({ name, description, imageUrl });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const _id = req.params.id;
		const existingCategory = await Category.findById(_id);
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

export async function deleteCategory(req, res) {
	const _id = req.params.id;
	try {
		const existingCategory = await Category.findById(_id);
		if (!existingCategory) {
			return res.status(404).json({ success: false, message: 'Category not found' });
		}

		await Category.findByIdAndDelete(_id);
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
