import Subcategory from '../models/subcategoryModel.js';
import Joi from 'joi';

const subcategoryCreateSchema = Joi.object({
	categoryId: Joi.string().required(),
	name: Joi.string().min(2).max(60).required(),
	description: Joi.string().min(3).max(600).required(),
	imageUrl: Joi.string().required(),
});

const subcategoryUpdateSchema = Joi.object({
	categoryId: Joi.string().required(),
	name: Joi.string().min(2).max(60).required(),
	description: Joi.string().min(3).max(600).required(),
	imageUrl: Joi.string().allow('').optional(),
});

export async function getAllSubcategories(req, res) {
	try {
		const subcategories = await Subcategory.find()
			.populate('categoryId', 'name')
			.sort({ createdAt: -1 });
		res.status(200).json({ success: true, data: subcategories });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getSubcategoriesByCategory(req, res) {
	const { categoryId } = req.params;
	try {
		const subcategories = await Subcategory.find({ categoryId })
			.populate('categoryId', 'name')
			.sort({ createdAt: -1 });
		res.status(200).json({ success: true, data: subcategories });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function singleSubcategory(req, res) {
	const _id = req.params.id;
	try {
		const subcategory = await Subcategory.findById(_id).populate('categoryId', 'name');
		if (!subcategory) {
			return res.status(404).json({ success: false, message: 'Subcategory not found' });
		}
		res.status(200).json({ success: true, data: subcategory });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function createSubcategory(req, res) {
	const { categoryId, name, description, imageUrl } = req.body;
	try {
		const { error } = subcategoryCreateSchema.validate({ categoryId, name, description, imageUrl });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const result = await Subcategory.create({ categoryId, name, description, imageUrl });
		res.status(201).json({ success: true, message: 'created', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function updateSubcategory(req, res) {
	const { categoryId, name, description, imageUrl } = req.body;
	try {
		const { error } = subcategoryUpdateSchema.validate({ categoryId, name, description, imageUrl });
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const _id = req.params.id;
		const existing = await Subcategory.findById(_id);
		if (!existing) {
			return res.status(404).json({ success: false, message: 'Subcategory not found' });
		}

		existing.categoryId = categoryId;
		existing.name = name;
		existing.description = description;
		if (imageUrl) existing.imageUrl = imageUrl;

		const result = await existing.save();
		res.status(200).json({ success: true, message: 'updated', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function deleteSubcategory(req, res) {
	const _id = req.params.id;
	try {
		const existing = await Subcategory.findById(_id);
		if (!existing) {
			return res.status(404).json({ success: false, message: 'Subcategory not found' });
		}

		await Subcategory.findByIdAndDelete(_id);
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
