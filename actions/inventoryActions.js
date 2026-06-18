'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import { uploadToR2 } from '@/lib/cloudflareUploader';
import Inventory from '@/model/inventory';
import Joi from 'joi';

export const uploadInventoryImage = async (file, folder = 'inventory', options = {}) => {
  try {
    await verifyAdmin();
    if (!file || !file.size) return '';
    const url = await uploadToR2(file, typeof options === 'string' ? options : { folder, ...options });
    return url;
  } catch (error) {
    throw new Error(error.message);
  }
};

const inventoryCreateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
  price: Joi.number().min(0).optional(),
  quantity: Joi.number().min(0).optional(),
  variantstatus: Joi.boolean().optional(),
  specifications: Joi.array().items(Joi.object({ name: Joi.string().required(), value: Joi.string().required() }).unknown()).optional(),
  variants: Joi.array().items(
    Joi.object({
      name: Joi.string().allow('').optional(),
      color: Joi.string().allow('').optional(),
      storage: Joi.string().allow('').optional(),
      price: Joi.number().min(0).required(),
      quantity: Joi.number().min(0).required(),
      imageUrl: Joi.string().allow('').optional(),
      message: Joi.string().allow('').optional(),
    }).unknown()
  ).optional(),
});

const inventoryUpdateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
  price: Joi.number().min(0).optional(),
  quantity: Joi.number().min(0).optional(),
  variantstatus: Joi.boolean().optional(),
  specifications: Joi.array().items(Joi.object({ name: Joi.string().required(), value: Joi.string().required() }).unknown()).optional(),
  variants: Joi.array().items(
    Joi.object({
      name: Joi.string().allow('').optional(),
      color: Joi.string().allow('').optional(),
      storage: Joi.string().allow('').optional(),
      price: Joi.number().min(0).required(),
      quantity: Joi.number().min(0).required(),
      imageUrl: Joi.string().allow('').optional(),
      message: Joi.string().allow('').optional(),
    }).unknown()
  ).optional(),
});

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export const createInventoryAction = async (formData) => {
  try {
    const token = await verifyAdmin();
    const productName = formData.get('productName');
    const description = formData.get('description');
    const category = formData.get('category');
    const subcategory = formData.get('subcategory') || '';
    const price = parseFloat(formData.get('price')) || 0;
    const quantity = parseInt(formData.get('quantity')) || 0;
    const imageFile = formData.get('imageUrl');
    const hasVariants = formData.get('variantstatus') === 'true';
    const specsRaw = formData.get('specifications');
    const specifications = specsRaw ? JSON.parse(specsRaw) : [];

    const variantCount = parseInt(formData.get('variantCount') || '0');
    const pSlug = slugify(productName || '');

    let imageUrl = '';
    if (imageFile && imageFile.size > 0 && (imageFile.type === 'image/jpeg' || imageFile.type === 'image/png')) {
      imageUrl = await uploadToR2(imageFile, 'inventory');
    }

    const variants = [];
    for (let i = 0; i < variantCount; i++) {
      const vName = formData.get(`variantName_${i}`) || '';
      const vColor = formData.get(`variantColor_${i}`) || '';
      const vStorage = formData.get(`variantStorage_${i}`) || '';
      const vPrice = parseFloat(formData.get(`variantPrice_${i}`)) || 0;
      const vQty = parseInt(formData.get(`variantQty_${i}`)) || 0;
      const vMsg = formData.get(`variantMsg_${i}`) || '';
      const vImageFile = formData.get(`variantImage_${i}`);

      let vImageUrl = '';
      if (vImageFile && vImageFile.size > 0 && (vImageFile.type === 'image/jpeg' || vImageFile.type === 'image/png')) {
        vImageUrl = await uploadToR2(vImageFile, {
          folder: 'inventory',
          productSlug: pSlug,
          colorName: vColor || vName || undefined,
        });
      }

      variants.push({
        name: vName,
        color: vColor,
        storage: vStorage,
        price: vPrice,
        quantity: vQty,
        imageUrl: vImageUrl || imageUrl,
        message: vMsg,
      });
    }

    const { error } = inventoryCreateSchema.validate({
      productName,
      description,
      category,
      subcategory,
      imageUrl: imageUrl || (variants.length > 0 ? variants[0].imageUrl : ''),
      price: hasVariants ? 0 : price,
      quantity: hasVariants ? 0 : quantity,
      variantstatus: hasVariants && variants.length > 0,
      specifications,
      variants,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();

    await Inventory.create({
      productName,
      description,
      imageUrl: imageUrl || (variants.length > 0 ? variants[0].imageUrl : ''),
      price: hasVariants ? 0 : price,
      quantity: hasVariants ? 0 : quantity,
      category,
      subcategory: subcategory || undefined,
      variantstatus: hasVariants && variants.length > 0,
      specifications,
      variants,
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
    const result = await Inventory.find({})
      .populate('category', 'name')
      .populate('subcategory', 'name')
      .sort({ createdAt: -1 });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const fetchInventoryById = async (id) => {
  try {
    await connectToDatabase();
    const result = await Inventory.findById(id)
      .populate('category', 'name')
      .populate('subcategory', 'name');
    if (!result) return null;
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const updateInventoryAction = async (_id, data) => {
  try {
    const token = await verifyAdmin();
    const { productName, description, category, subcategory, imageUrl, price, quantity, variantstatus, specifications, variants } = data;

    const { error } = inventoryUpdateSchema.validate({
      productName, description, category, subcategory, imageUrl, price, quantity, variantstatus, specifications, variants,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();

    const updateFields = {
      productName, description, category,
      subcategory: subcategory || undefined,
      imageUrl, price, quantity,
      variantstatus: !!variantstatus,
      specifications: specifications || [],
      variants: variants || [],
      updatedBy: token.mongoId,
    };

    const result = await Inventory.findOneAndUpdate({ _id }, updateFields, { new: true });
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
