'use server';

import { uploadToR2 } from '@/lib/cloudflareUploader';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import Category from '@/model/category';
import Joi from 'joi';

const categoryCreateSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  imageUrl: Joi.string().required(),
});

const categoryUpdateSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  imageUrl: Joi.string().allow('').optional(),
});

export const fetchAllCategoryAction = async () => {
  try {
    await connectToDatabase();
    const result = await Category.find();
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchCategoryAction = async (_id) => {
  try {
    await connectToDatabase();
    const result = await Category.findOne({ _id });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const createCategoryAction = async (formData) => {
  try {
    await verifyAdmin();

    const name = formData.get('name')?.toString();
    const description = formData.get('description')?.toString();
    const imageFile = formData.get('imageUrl');

    if (!imageFile || (imageFile.type !== 'image/jpeg' && imageFile.type !== 'image/png')) {
      throw new Error('Image is required and must be JPEG or PNG');
    }

    const imageUrl = await uploadToR2(imageFile, 'categories');

    const { error } = categoryCreateSchema.validate({ name, description, imageUrl });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    await Category.create({ name, description, imageUrl });
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const updateCategoryAction = async (formData) => {
  try {
    await verifyAdmin();

    const categoryId = formData.get('categoryId')?.toString();
    const name = formData.get('name')?.toString();
    const description = formData.get('description')?.toString();
    const imageFile = formData.get('imageUrl');

    let imageUrl;
    if (imageFile && imageFile.size > 0 && (imageFile.type === 'image/jpeg' || imageFile.type === 'image/png')) {
      imageUrl = await uploadToR2(imageFile, 'categories');
    }

    const { error } = categoryUpdateSchema.validate({ name, description, imageUrl });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    const existingCategory = await Category.findOne({ _id: categoryId });
    if (!existingCategory) throw new Error('Category not found');

    existingCategory.name = name;
    existingCategory.description = description;
    if (imageUrl) existingCategory.imageUrl = imageUrl;

    await existingCategory.save();
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const deleteCategoryAction = async (_id) => {
  try {
    await verifyAdmin();
    await connectToDatabase();
    await Category.findByIdAndDelete(_id);
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};
