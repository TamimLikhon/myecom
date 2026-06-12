'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import Inventory from '@/model/inventory';
import Sales from '@/model/sales';
import Joi from 'joi';

export const updateProductStockAction = async (_id, price, quantity) => {
  try {
    await connectToDatabase();
    await verifyAdmin();
    const result = await Inventory.findOneAndUpdate({ _id },{price, quantity}, { new: true });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchAllProductsAction = async () => {
  try {
    await connectToDatabase();
    const result = await Inventory.find({});
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  } 
}