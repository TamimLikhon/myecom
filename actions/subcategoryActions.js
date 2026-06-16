'use server';

import { uploadToR2 } from '@/lib/cloudflareUploader';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import Subcategory from '@/model/subcategory';
import Joi from 'joi';

const subcategoryCreateSchema = Joi.object({
  categoryId: Joi.string().required(),
  name: Joi.string().required(),
  description: Joi.string().required(),
  imageUrl: Joi.string().required(),
});

const subcategoryUpdateSchema = Joi.object({
  categoryId: Joi.string().required(),
  name: Joi.string().required(),
  description: Joi.string().required(),
  imageUrl: Joi.string().allow('').optional(),
});

export const fetchAllSubcategoryAction = async () => {
  try {
    await connectToDatabase();
    const result = await Subcategory.find().populate('categoryId', 'name');
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchSubcategoryAction = async (_id) => {
  try {
    await connectToDatabase();
    const result = await Subcategory.findOne({ _id }).populate('categoryId', 'name');
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchSubcategoriesByCategoryAction = async (categoryId) => {
  try {
    await connectToDatabase();
    const result = await Subcategory.find({ categoryId }).populate('categoryId', 'name');
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const createSubcategoryAction = async (formData) => {
  try {
    await verifyAdmin();

    const categoryId = formData.get('categoryId')?.toString();
    const name = formData.get('name')?.toString();
    const description = formData.get('description')?.toString();
    const imageFile = formData.get('imageUrl');

    if (!imageFile || (imageFile.type !== 'image/jpeg' && imageFile.type !== 'image/png')) {
      throw new Error('Image is required and must be JPEG or PNG');
    }

    const imageUrl = await uploadToR2(imageFile, 'subcategories');

    const { error } = subcategoryCreateSchema.validate({ categoryId, name, description, imageUrl });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    await Subcategory.create({ categoryId, name, description, imageUrl });
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const updateSubcategoryAction = async (formData) => {
  try {
    await verifyAdmin();

    const subcategoryId = formData.get('subcategoryId')?.toString();
    const categoryId = formData.get('categoryId')?.toString();
    const name = formData.get('name')?.toString();
    const description = formData.get('description')?.toString();
    const imageFile = formData.get('imageUrl');

    let imageUrl;
    if (imageFile && imageFile.size > 0 && (imageFile.type === 'image/jpeg' || imageFile.type === 'image/png')) {
      imageUrl = await uploadToR2(imageFile, 'subcategories');
    }

    const { error } = subcategoryUpdateSchema.validate({ categoryId, name, description, imageUrl });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    const existing = await Subcategory.findOne({ _id: subcategoryId });
    if (!existing) throw new Error('Subcategory not found');

    existing.categoryId = categoryId;
    existing.name = name;
    existing.description = description;
    if (imageUrl) existing.imageUrl = imageUrl;

    await existing.save();
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const deleteSubcategoryAction = async (_id) => {
  try {
    await verifyAdmin();
    await connectToDatabase();
    await Subcategory.findByIdAndDelete(_id);
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};
