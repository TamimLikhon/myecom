'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import { uploadToR2 } from '@/lib/cloudflareUploader';
import Inventory from '@/model/inventory';
import Joi from 'joi';

const inventoryCreateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  quantity: Joi.number().min(0).required(),
  price: Joi.number().min(0).required(),
  imageUrl: Joi.string().allow('').optional(),
});

const inventoryUpdateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  quantity: Joi.number().min(0).required(),
  price: Joi.number().min(0).required(),
  imageUrl: Joi.string().allow('').optional(),
});

export const createInventoryAction = async (formData) => {
  try {
    const token = await verifyAdmin();
    const productName = formData.get('productName');
    const quantity = parseInt(formData.get('quantity'));
    const price = parseFloat(formData.get('price'));
    const imageFile = formData.get('imageUrl');

    let imageUrl = '';
    if (imageFile && imageFile.size > 0 && (imageFile.type === 'image/jpeg' || imageFile.type === 'image/png')) {
      imageUrl = await uploadToR2(imageFile, 'inventory');
    }

    const { error } = inventoryCreateSchema.validate({ productName, quantity, price, imageUrl });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    await Inventory.create({
      productName,
      imageUrl,
      price,
      quantity,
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
    const result = await Inventory.find({}).sort({ createdAt: -1 });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const updateInventoryAction = async (_id, data) => {
  try {
    const token = await verifyAdmin();
    const { productName, quantity, price, imageUrl } = data;

    const { error } = inventoryUpdateSchema.validate({ productName, quantity, price, imageUrl });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    const result = await Inventory.findOneAndUpdate(
      { _id },
      { productName, quantity, price, imageUrl, updatedBy: token.mongoId },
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
