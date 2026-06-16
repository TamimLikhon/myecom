'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import { uploadToR2 } from '@/lib/cloudflareUploader';
import Inventory from '@/model/inventory';
import Joi from 'joi';

const inventoryCreateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  shortDescription: Joi.string().min(3).max(300).required(),
  quantity: Joi.number().min(0).required(),
  price: Joi.number().min(0).required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
});

const inventoryUpdateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  shortDescription: Joi.string().min(3).max(300).required(),
  quantity: Joi.number().min(0).required(),
  price: Joi.number().min(0).required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
});

export const createInventoryAction = async (formData) => {
  try {
    const token = await verifyAdmin();
    const productName = formData.get('productName');
    const description = formData.get('description');
    const shortDescription = formData.get('shortDescription');
    const quantity = parseInt(formData.get('quantity'));
    const price = parseFloat(formData.get('price'));
    const category = formData.get('category');
    const subcategory = formData.get('subcategory') || '';
    const imageFile = formData.get('imageUrl');

    let imageUrl = '';
    if (imageFile && imageFile.size > 0 && (imageFile.type === 'image/jpeg' || imageFile.type === 'image/png')) {
      imageUrl = await uploadToR2(imageFile, 'inventory');
    }

    const { error } = inventoryCreateSchema.validate({
      productName, description, shortDescription, quantity, price, category, subcategory, imageUrl,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    await Inventory.create({
      productName,
      description,
      shortDescription,
      imageUrl,
      price,
      quantity,
      category,
      subcategory: subcategory || undefined,
      updatedBy: token.mongoId,
    });

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const fetchAllInventoryAction = async () => {
  try {
    await connectToDatabase();
    const result = await Inventory.find({}).populate('category', 'name').populate('subcategory', 'name').sort({ createdAt: -1 });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchInventoryBySlug = async (slug) => {
  try {
    await connectToDatabase();
    const result = await Inventory.findOne({ slug }).populate('category', 'name');
    if (!result) return null;
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchInventoryByCategory = async (categoryId) => {
  try {
    await connectToDatabase();
    const result = await Inventory.find({ category: categoryId }).populate('category', 'name').sort({ createdAt: -1 });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const updateInventoryAction = async (_id, data) => {
  try {
    const token = await verifyAdmin();
    const { productName, description, shortDescription, quantity, price, category, subcategory, imageUrl } = data;

    const { error } = inventoryUpdateSchema.validate({
      productName, description, shortDescription, quantity, price, category, subcategory, imageUrl,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    const result = await Inventory.findOneAndUpdate(
      { _id },
      { productName, description, shortDescription, quantity, price, category, subcategory: subcategory || undefined, imageUrl, updatedBy: token.mongoId },
      { new: true }
    );
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const deleteInventoryAction = async (_id) => {
  try {
    await verifyAdmin();
    await connectToDatabase();
    await Inventory.findByIdAndDelete(_id);
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};
