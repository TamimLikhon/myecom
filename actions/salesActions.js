'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyModerator } from '@/lib/checkModerator';
import Inventory from '@/model/inventory';
import Sales from '@/model/sales';
import Joi from 'joi';



export const fetchProductAction = async (_id) => {
  try {
    await connectToDatabase();
    const result = await Inventory.findOne({ _id });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};
// on dashboard moderator will see all the product he will search by name and select the correct product: there we will get productId, we will look on the stock that is it available or not if available : moderator will proced by adding quantity buyerdeatils and it will create new document on our sales collection
export const saleProductAction = async (data) => {
  try {
    await connectToDatabase();
    await verifyModerator(); 
    const { productId} = data;
    const product = await Inventory.findById(productId);
    if (!product) throw new Error('Product not found');
    if (product.stock < quantity) throw new Error('Insufficient stock');

    const checkout = new Sales({ ...data, checkoutby: adminId });
    product.stock -= quantity;
    await product.save();
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};