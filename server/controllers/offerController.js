import Offer from '../models/offerModel.js';
import Inventory from '../models/inventoryModel.js';
import Joi from 'joi';

const offerCreateSchema = Joi.object({
	offerName: Joi.string().min(2).max(100).required(),
	discountPercentage: Joi.number().min(0).max(100).required(),
	offerstartDate: Joi.date().required(),
	offerendDate: Joi.date().greater(Joi.ref('offerstartDate')).required(),
	categoryId: Joi.string().allow('', null),
	subcategoryId: Joi.string().allow('', null),
	productId: Joi.string().allow('', null)
});

const offerUpdateSchema = Joi.object({
	offerName: Joi.string().min(2).max(100).required(),
	discountPercentage: Joi.number().min(0).max(100).required(),
	offerstartDate: Joi.date().required(),
	offerendDate: Joi.date().greater(Joi.ref('offerstartDate')).required(),
	categoryId: Joi.string().allow('', null),
	subcategoryId: Joi.string().allow('', null),
	productId: Joi.string().allow('', null),
});

export const getAllOffers = async (req, res) => {
  try {
    const offers = await Offer.find()
      .populate('categoryId')
      .populate('subcategoryId')
      .populate('productId');
    res.status(200).json({ success: true, data: offers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const singleOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const offer = await Offer.findById(id)
      .populate('categoryId')
      .populate('subcategoryId')
      .populate('productId');
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }
    res.status(200).json({ success: true, data: offer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createOffer = async (req, res) => {
  try {
    const { error } = offerCreateSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    const newOffer = new Offer(req.body);
    await newOffer.save();
    res.status(201).json({ success: true, data: newOffer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = offerUpdateSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    const updatedOffer = await Offer.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedOffer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }
    res.status(200).json({ success: true, data: updatedOffer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedOffer = await Offer.findByIdAndDelete(id);
    if (!deletedOffer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }
    res.status(200).json({ success: true, message: 'Offer deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getActiveOffers = async (req, res) => {
  try {
    const now = new Date();
    const offers = await Offer.find({
      offerstartDate: { $lte: now },
      offerendDate: { $gte: now }
    })
      .populate('categoryId')
      .populate('subcategoryId')
      .populate('productId');
    res.status(200).json({ success: true, data: offers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductsByCategoryForOffer = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const products = await Inventory.find({ category: categoryId })
      .populate('category')
      .populate('subcategory');
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductsBySubcategoryForOffer = async (req, res) => {
  try {
    const { subcategoryId } = req.params;
    const products = await Inventory.find({ subcategory: subcategoryId })
      .populate('category')
      .populate('subcategory');
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};