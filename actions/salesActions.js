'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyModerator } from '@/lib/checkModerator';
import Inventory from '@/model/inventory';
import Sales from '@/model/sales';
import Joi from 'joi';

const checkoutSchema = Joi.object({
  buyerName: Joi.string().min(2).max(100).required(),
  buyernumber: Joi.number().required(),
  buyerAddress: Joi.string().min(2).max(500).optional().allow(''),
  items: Joi.array()
    .items(
      Joi.object({
        productId: Joi.string().required(),
        quantity: Joi.number().min(1).required(),
        price: Joi.number().min(0).required(),
      })
    )
    .min(1)
    .required(),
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
    const { buyerName, buyernumber, buyerAddress, items } = data;

    const { error } = checkoutSchema.validate({ buyerName, buyernumber, buyerAddress, items });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();

    const transactionId =
      new Date().getTime().toString(36) + Math.random().toString(36).substring(2, 8);

    const createdSales = [];

    for (const item of items) {
      const product = await Inventory.findById(item.productId);
      if (!product) throw new Error(`Product not found: ${item.productId}`);
      if (product.quantity < item.quantity) {
        throw new Error(`Insufficient stock for "${product.productName}"`);
      }

      await Inventory.findByIdAndUpdate(item.productId, {
        $inc: { quantity: -item.quantity },
      });

      const sale = await Sales.create({
        buyerName,
        buyernumber,
        buyerAddress,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        checkoutby: token.mongoId,
        transactionId,
      });

      createdSales.push(sale);
    }

    return { success: true, transactionId };
  } catch (error) {
    return { error: error.message };
  }
};

export const fetchSalesByTransactionAction = async (transactionId) => {
  try {
    await connectToDatabase();
    const result = await Sales.find({ transactionId })
      .populate('productId', 'productName imageUrl price')
      .populate('checkoutby', 'name email');
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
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
