import Inventory from '../models/inventoryModel.js';
import Joi from 'joi';

const inventorySchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  brand: Joi.string().allow('', null),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('', null),
  specifications: Joi.array().items(Joi.object({ key: Joi.string().allow(''), value: Joi.string().allow('') })),
  hasVariants: Joi.boolean(),
  basePrice: Joi.number().min(0).allow(null),
  salePrice: Joi.number().min(0).allow(null),
  quantity: Joi.number().min(0),
  imageUrl: Joi.string().allow('', null),
  variants: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      attributes: Joi.array().items(Joi.object({ key: Joi.string().allow(''), value: Joi.string().allow('') })),
      price: Joi.number().min(0).required(),
      salePrice: Joi.number().min(0).allow(null),
      quantity: Joi.number().min(0).required(),
      imageUrl: Joi.array().items(Joi.string())
    })
  )
});

export const getAllInventory = async (req, res) => {
  try {
    const inventory = await Inventory.find().populate('category').populate('subcategory');
    res.status(200).json({ success: true, count: inventory.length, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCategorizedInventory = async (req, res) => {
  try {
    const inventory = await Inventory.find()
      .populate('category')
      .populate('subcategory')
      .sort({ category: 1, subcategory: 1 });
    res.status(200).json({ success: true, count: inventory.length, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInventoryByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const inventory = await Inventory.find({ category: categoryId }).populate('category').populate('subcategory');
    res.status(200).json({ success: true, count: inventory.length, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInventoryBySubCategory = async (req, res) => {
  try {
    const { subcategoryId } = req.params;
    const inventory = await Inventory.find({ subcategory: subcategoryId }).populate('category').populate('subcategory');
    res.status(200).json({ success: true, count: inventory.length, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const singleInventoryBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    // Accept both MongoDB ObjectId and slug in the same route param
    const isObjectId = /^[a-f\d]{24}$/i.test(slug);
    const query = isObjectId ? { _id: slug } : { slug };
    const inventory = await Inventory.findOne(query).populate('category').populate('subcategory');
    if (!inventory) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }
    res.status(200).json({ success: true, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createInventory = async (req, res) => {
  try {
    const { error, value } = inventorySchema.validate(req.body, { stripUnknown: true });
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    // Sanitize: remove price fields that are null/undefined/NaN/negative
    const data = { ...value };
    if (data.salePrice == null || isNaN(data.salePrice) || data.salePrice < 0) delete data.salePrice;
    if (data.basePrice == null || isNaN(data.basePrice) || data.basePrice < 0) delete data.basePrice;
    if (Array.isArray(data.variants)) {
      data.variants = data.variants.map((v) => {
        const variant = { ...v };
        if (variant.salePrice == null || isNaN(variant.salePrice) || variant.salePrice < 0) delete variant.salePrice;
        return variant;
      });
    }

    const newInventory = new Inventory(data);
    await newInventory.save();
    res.status(201).json({ success: true, data: newInventory });
  } catch (error) {
    console.log('createInventory error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { error, value } = inventorySchema.validate(req.body, { stripUnknown: true });
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });

    // Sanitize: remove price fields that are null/undefined/NaN/negative
    const data = { ...value };
    if (data.salePrice == null || isNaN(data.salePrice) || data.salePrice < 0) delete data.salePrice;
    if (data.basePrice == null || isNaN(data.basePrice) || data.basePrice < 0) delete data.basePrice;
    if (Array.isArray(data.variants)) {
      data.variants = data.variants.map((v) => {
        const variant = { ...v };
        if (variant.salePrice == null || isNaN(variant.salePrice) || variant.salePrice < 0) delete variant.salePrice;
        return variant;
      });
    }

    const updatedInventory = await Inventory.findByIdAndUpdate(
      id,
      data,
      { new: true, runValidators: true }
    );
    if (!updatedInventory) return res.status(404).json({ success: false, message: 'Inventory not found' });
    
    res.status(200).json({ success: true, data: updatedInventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedInventory = await Inventory.findByIdAndDelete(id);
    if (!deletedInventory) return res.status(404).json({ success: false, message: 'Inventory not found' });

    res.status(200).json({ success: true, message: 'Inventory deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const searchInventory = async (req, res) => {
  try {
    const { query } = req.query; 
    if (!query) {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }
    
    const inventory = await Inventory.find({
      name: { $regex: query, $options: 'i' }
    }).populate('category').populate('subcategory');
    
    res.status(200).json({ success: true, count: inventory.length, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};