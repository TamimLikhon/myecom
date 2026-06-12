'use server';

import fileUploader from '@/lib/fileUploader';
import {ConnectToDatabase} from '@/lib/mongodb';
import Product from '@/model/product';
import Joi from 'joi';

const joiProductCreateSchema = Joi.object({
	title: Joi.string().required(),
	shortDescription: Joi.string().required(),
	categories: Joi.array().items(Joi.string().min(1).required()),
	description: Joi.string().required(),
	author: Joi.string().required(),
	thumbnailURL: Joi.string().required(),
});

const joiProductUpdateSchema = Joi.object({
	title: Joi.string().required(),
	shortDescription: Joi.string().required(),
	categories: Joi.array().items(Joi.string().min(1).required()),
	description: Joi.string().required(),
	author: Joi.string().required(),
	thumbnailURL: Joi.string().allow('').optional(),
});

const createSlug = (title) => {
	return title
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');
};

export const fetchProductAction = async (_id) => {
	try {
		await ConnectToDatabase();

		const result = await Product.findOne({ _id });
		const dataObj = JSON.parse(JSON.stringify(result));
		return dataObj;
	} catch (error) {
		throw new Error(error.message);
	}
};

export const addProductAction = async (formData) => {
	try {
		const title = formData.get('title')?.toString();
		const Description = formData.get('Description')?.toString();
		const imageUrl = formData.get('imageUrl')?.toString();
		const price = formData.get('price')?.toString();
		const categories = formData.getAll('categories');

		if (
			!imageUrl ||
			(imageUrl.type !== 'image/jpeg' &&
				imageUrl.type !== 'image/png')
		) {
			throw new Error('Image is required!');
		}

		const thumbnailURL = await fileUploader(imageUrl, 'images');

		const { error, value } = joiProductCreateSchema.validate({
			title,
			Description,
			thumbnailURL,
			price,
			categories,
		});

		if (error) {
			throw new Error(error);
		}

		await ConnectToDatabase();

		let slug = createSlug(title);

		let exists = await News.findOne({ slug });
		let counter = 1;
		while (exists) {
			slug = `${createSlug(title)}-${counter}`;
			exists = await News.findOne({ slug });
			counter++;
		}

		const result = await News.create({
			title,
			slug,
			Description,
			price,
			categories,
			thumbnailURL,
		});

		if (result) {
			return { success: true };
		}
	} catch (error) {
		return { error: error.message };
	}
};

export const updateProductAction = async (formData) => {
	try {
		const productId = formData.get('productId')?.toString();
		const title = formData.get('title')?.toString();
		const description = formData.get('description')?.toString();
		const imageUrl = formData.get('imageUrl');
		const categories = formData.getAll('categories');
		const price = formData.get('price')?.toString();

		let thumbnailURL;

		if (
			imageUrl &&
			imageUrl.size > 0 &&
			(imageUrl.type === 'image/jpeg' ||
				imageUrl.type === 'image/png')
		) {
			thumbnailURL = await fileUploader(imageUrl, 'images');
		}

		const { error, value } = joiProductUpdateSchema.validate({
			title,
			description,
			price,
			categories,
			thumbnailURL,
		});

		if (error) {
			throw new Error(error);
		}

		await ConnectToDatabase();

		const existingProduct = await Product.findById(productId);
		if (!existingProduct) {
			throw new Error('Product not found');
		}

		existingProduct.title = title;
		existingProduct.description = description;
		existingProduct.price = price;
		existingProduct.categories = categories;
		if (imageUrl.size > 0) {
			existingProduct.thumbnailURL = thumbnailURL;
		}

		const result = await existingProduct.save();
		if (result) {
			return { success: true };
		}
	} catch (error) {
		return { error: error.message };
	}
};

export const deleteProductsAction = async (_id) => {
	try {
		await ConnectToDatabase();
		const result = await Product.findByIdAndDelete(_id);
		if (result) {
			return { success: true };
		}
	} catch (error) {
		return { error: error.message };
	}
};
