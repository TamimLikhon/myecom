'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyModerator } from '@/lib/checkModerator';
import Inventory from '@/model/inventory';
import Sales from '@/model/sales';
import Joi from 'joi';

const saleSchema = Joi.object({
  buyerName: Joi.string().min(2).max(100).required(),
  buyernumber: Joi.number().required(),
  productId: Joi.string().required(),
  quantity: Joi.number().min(1).required(),
  price: Joi.number().min(0).required(),
});

export const searchInventoryAction = async (query) => {
  try {
    await connectToDatabase();
    const result = await Inventory.find({
      productName: { $regex: query, $options: 'i' },
    })
      .select('productName imageUrl price quantity')
      .limit(10);
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchProductAction = async (_id) => {
  try {
    await connectToDatabase();
    const result = await Inventory.findById(_id);
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const saleProductAction = async (data) => {
  try {
    const token = await verifyModerator();
    const { buyerName, buyernumber, productId, quantity, price } = data;

    const { error } = saleSchema.validate({ buyerName, buyernumber, productId, quantity, price });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();

    const product = await Inventory.findById(productId);
    if (!product) throw new Error('Product not found');
    if (product.quantity < quantity) throw new Error('Insufficient stock');

    await Inventory.findByIdAndUpdate(productId, { $inc: { quantity: -quantity } });

    await Sales.create({
      buyerName,
      buyernumber,
      productId,
      quantity,
      price,
      checkoutby: token.mongoId,
    });

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const fetchAllSalesAction = async () => {
  try {
    await connectToDatabase();
    const result = await Sales.find({})
      .sort({ createdAt: -1 })
      .populate('productId', 'productName imageUrl price')
      .populate('checkoutby', 'name email');
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};
