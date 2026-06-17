'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import Offer from '@/model/offer';
import Joi from 'joi';

const offerCreateSchema = Joi.object({
  offerName: Joi.string().required(),
  discountPercentage: Joi.number().min(0).max(100).required(),
  offerstartDate: Joi.date().required(),
  offerendDate: Joi.date().greater(Joi.ref('offerstartDate')).required(),
  categoryId: Joi.string().allow('').optional(),
  subcategoryId: Joi.string().allow('').optional(),
  productId: Joi.string().allow('').optional(),
}).or('categoryId', 'subcategoryId', 'productId');

const offerUpdateSchema = Joi.object({
  offerName: Joi.string().required(),
  discountPercentage: Joi.number().min(0).max(100).required(),
  offerstartDate: Joi.date().required(),
  offerendDate: Joi.date().greater(Joi.ref('offerstartDate')).required(),
  categoryId: Joi.string().allow('').optional(),
  subcategoryId: Joi.string().allow('').optional(),
  productId: Joi.string().allow('').optional(),
}).or('categoryId', 'subcategoryId', 'productId');

export const fetchAllOfferAction = async () => {
  try {
    await connectToDatabase();
    const result = await Offer.find()
      .populate('categoryId', 'name')
      .populate('subcategoryId', 'name')
      .populate('productId', 'productName');
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchOfferAction = async (_id) => {
  try {
    await connectToDatabase();
    const result = await Offer.findOne({ _id })
      .populate('categoryId', 'name')
      .populate('subcategoryId', 'name')
      .populate('productId', 'productName');
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const createOfferAction = async (formData) => {
  try {
    await verifyAdmin();

    const offerName = formData.get('offerName')?.toString();
    const discountPercentage = parseFloat(formData.get('discountPercentage')?.toString() || '0');
    const offerstartDate = formData.get('offerstartDate')?.toString();
    const offerendDate = formData.get('offerendDate')?.toString();
    const categoryId = formData.get('categoryId')?.toString() || undefined;
    const subcategoryId = formData.get('subcategoryId')?.toString() || undefined;
    const productId = formData.get('productId')?.toString() || undefined;

    const { error } = offerCreateSchema.validate({
      offerName,
      discountPercentage,
      offerstartDate,
      offerendDate,
      categoryId,
      subcategoryId,
      productId,
    });
    if (error) throw new Error(error.details[0].message);

    const createData = { offerName, discountPercentage, offerstartDate, offerendDate };
    if (categoryId) createData.categoryId = categoryId;
    if (subcategoryId) createData.subcategoryId = subcategoryId;
    if (productId) createData.productId = productId;

    await connectToDatabase();
    await Offer.create(createData);
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const updateOfferAction = async (formData) => {
  try {
    await verifyAdmin();

    const offerId = formData.get('offerId')?.toString();
    const offerName = formData.get('offerName')?.toString();
    const discountPercentage = parseFloat(formData.get('discountPercentage')?.toString() || '0');
    const offerstartDate = formData.get('offerstartDate')?.toString();
    const offerendDate = formData.get('offerendDate')?.toString();
    const categoryId = formData.get('categoryId')?.toString() || undefined;
    const subcategoryId = formData.get('subcategoryId')?.toString() || undefined;
    const productId = formData.get('productId')?.toString() || undefined;

    const { error } = offerUpdateSchema.validate({
      offerName,
      discountPercentage,
      offerstartDate,
      offerendDate,
      categoryId,
      subcategoryId,
      productId,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    const existing = await Offer.findOne({ _id: offerId });
    if (!existing) throw new Error('Offer not found');

    existing.offerName = offerName;
    existing.discountPercentage = discountPercentage;
    existing.offerstartDate = offerstartDate;
    existing.offerendDate = offerendDate;
    existing.categoryId = categoryId || undefined;
    existing.subcategoryId = subcategoryId || undefined;
    existing.productId = productId || undefined;

    await existing.save();
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const deleteOfferAction = async (_id) => {
  try {
    await verifyAdmin();
    await connectToDatabase();
    await Offer.findByIdAndDelete(_id);
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};
