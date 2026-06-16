'use server';

import { uploadToR2 } from '@/lib/cloudflareUploader';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import Product from '@/model/product';
import Joi from 'joi';

const productCreateSchema = Joi.object({
  title: Joi.string().min(3).max(60).required(),
  description: Joi.string().min(3).max(600).required(),
  price: Joi.number().min(0).required(),
  category: Joi.string().required(),
  imageUrl: Joi.array().items(Joi.string()).min(1).required(),
  userId: Joi.string().required(),
});

const productUpdateSchema = Joi.object({
  title: Joi.string().min(3).max(60).required(),
  description: Joi.string().min(3).max(600).required(),
  price: Joi.number().min(0).required(),
  category: Joi.string().required(),
  imageUrl: Joi.array().items(Joi.string()).optional(),
  userId: Joi.string().required(),
});

export const fetchProductAction = async (_id) => {
  try {
    await connectToDatabase();
    const result = await Product.findOne({ _id });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const addProductAction = async (formData) => {
  try {
    await verifyAdmin();

    const title = formData.get('title')?.toString();
    const description = formData.get('shortDescription')?.toString();
    const price = Number(formData.get('price')?.toString() ?? 0);
    const categories = formData.getAll('categories');
    const thumbnailImage = formData.get('imageUrl');
    const userId = formData.get('userId')?.toString();

    if (
      !thumbnailImage ||
      (thumbnailImage.type !== 'image/jpeg' && thumbnailImage.type !== 'image/png')
    ) {
      throw new Error('Image is required and must be JPEG or PNG');
    }

    const imageUrl = [await uploadToR2(thumbnailImage, 'products')];
    const category = categories.length > 0 ? categories[0] : '';

    const { error } = productCreateSchema.validate({
      title,
      description,
      price,
      category,
      imageUrl,
      userId,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    await Product.create({
      title,
      description,
      price,
      category,
      imageUrl,
      userId,
    });
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};
 
export const updateProductAction = async (formData) => {
  try {
    await verifyAdmin();

    const productId = formData.get('productId')?.toString();
    const title = formData.get('title')?.toString();
    const description = formData.get('description')?.toString();
    const price = Number(formData.get('price')?.toString() ?? 0);
    const categories = formData.getAll('categories');
    const thumbnailImage = formData.get('imageUrl');

    let imageUrl;
    if (
      thumbnailImage &&
      thumbnailImage.size > 0 &&
      (thumbnailImage.type === 'image/jpeg' || thumbnailImage.type === 'image/png')
    ) {
      imageUrl = [await uploadToR2(thumbnailImage, 'products')];
    }

    const category = categories.length > 0 ? categories[0] : '';

    const { error } = productUpdateSchema.validate({
      title,
      description,
      price,
      category,
      imageUrl,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    const existingProduct = await Product.findById(productId);
    if (!existingProduct) throw new Error('Product not found');

    existingProduct.title = title;
    existingProduct.description = description;
    existingProduct.price = price;
    existingProduct.category = category;
    if (imageUrl) existingProduct.imageUrl = imageUrl;

    await existingProduct.save();
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const deleteProductsAction = async (_id) => {
  try {
    await verifyAdmin();
    await connectToDatabase();
    await Product.findByIdAndDelete(_id);
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};
