'use server';

import { connectToDatabase } from '@/lib/mongodb';
import { verifyAdmin } from '@/lib/checkAdmin';
import { uploadToR2 } from '@/lib/cloudflareUploader';
import Inventory from '@/model/inventory';
import Joi from 'joi';

const colorImageItem = Joi.object({
  color: Joi.string().required(),
  urls: Joi.array().items(Joi.string().required()).min(1).required(),
});

const inventoryCreateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  shortDescription: Joi.string().min(3).max(300).required(),
  quantity: Joi.number().min(0).required(),
  price: Joi.number().min(0).required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
  model: Joi.string().allow('').optional(),
  isParent: Joi.boolean().optional(),
  specifications: Joi.array().items(Joi.object({ name: Joi.string().required(), value: Joi.string().required() })).optional(),
  colorImages: Joi.array().items(colorImageItem).optional(),
});

const inventoryUpdateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  shortDescription: Joi.string().min(3).max(300).required(),
  quantity: Joi.number().min(0).optional(),
  price: Joi.number().min(0).required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
  model: Joi.string().allow('').optional(),
  isParent: Joi.boolean().optional(),
  specifications: Joi.array().items(Joi.object({ name: Joi.string().required(), value: Joi.string().required() })).optional(),
  colorImages: Joi.array().items(colorImageItem).optional(),
});

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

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
    const model = formData.get('model') || '';
    const isParent = formData.get('isParent') === 'true';
    const specsRaw = formData.get('specifications');
    const specifications = specsRaw ? JSON.parse(specsRaw) : [];

    const colorCount = parseInt(formData.get('colorCount') || '0');
    const pSlug = slugify(productName || '');
    const mSlug = slugify(model || '');

    const mobileRegionsRaw = formData.get('mobileRegions');
    const mobileStoragesRaw = formData.get('mobileStorages');
    const regions = mobileRegionsRaw ? JSON.parse(mobileRegionsRaw) : [];
    const storages = mobileStoragesRaw ? JSON.parse(mobileStoragesRaw) : [];

    const colorImages = [];
    for (let i = 0; i < colorCount; i++) {
      const colorName = formData.get(`colorName_${i}`);
      if (!colorName || !colorName.trim()) continue;

      const fileCount = parseInt(formData.get(`colorFileCount_${i}`) || '0');
      const urls = [];

      for (let j = 0; j < fileCount; j++) {
        const file = formData.get(`colorFile_${i}_${j}`);
        if (file && file.size > 0) {
          const url = await uploadToR2(file, {
            folder: 'inventory',
            productSlug: pSlug,
            modelSlug: mSlug || undefined,
            colorName: colorName,
          });
          urls.push(url);
        }
      }

      const existingUrlsRaw = formData.get(`colorExistingUrls_${i}`);
      const existingUrls = existingUrlsRaw ? JSON.parse(existingUrlsRaw) : [];

      if (urls.length > 0 || existingUrls.length > 0) {
        colorImages.push({ color: colorName.trim(), urls: [...existingUrls, ...urls] });
      }
    }

    let imageUrl = '';
    if (imageFile && imageFile.size > 0 && (imageFile.type === 'image/jpeg' || imageFile.type === 'image/png')) {
      imageUrl = await uploadToR2(imageFile, 'inventory');
    }

    if (!imageUrl && colorImages.length > 0 && colorImages[0].urls.length > 0) {
      imageUrl = colorImages[0].urls[0];
    }

    const { error } = inventoryCreateSchema.validate({
      productName, description, shortDescription, quantity, price, category, subcategory, imageUrl, model, isParent, specifications, colorImages,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    await Inventory.create({
      productName,
      description,
      shortDescription,
      imageUrl,
      model,
      price,
      quantity,
      category,
      subcategory: subcategory || undefined,
      isParent,
      specifications,
      colorImages,
      regions,
      storages,
      updatedBy: token.mongoId,
    });
    

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const uploadColorImagesAction = async (formData, productSlug, modelSlug) => {
  try {
    await verifyAdmin();
    const colorCount = parseInt(formData.get('colorCount') || '0');
    const pSlug = slugify(productSlug || '');
    const mSlug = slugify(modelSlug || '');

    const colorImages = [];
    for (let i = 0; i < colorCount; i++) {
      const colorName = formData.get(`colorName_${i}`);
      if (!colorName || !colorName.trim()) continue;

      const fileCount = parseInt(formData.get(`colorFileCount_${i}`) || '0');
      const urls = [];

      for (let j = 0; j < fileCount; j++) {
        const file = formData.get(`colorFile_${i}_${j}`);
        if (file && file.size > 0) {
          const url = await uploadToR2(file, {
            folder: 'inventory',
            productSlug: pSlug,
            modelSlug: mSlug || undefined,
            colorName: colorName,
          });
          urls.push(url);
        }
      }

      const existingUrlsRaw = formData.get(`colorExistingUrls_${i}`);
      const existingUrls = existingUrlsRaw ? JSON.parse(existingUrlsRaw) : [];

      if (urls.length > 0 || existingUrls.length > 0) {
        colorImages.push({ color: colorName.trim(), urls: [...existingUrls, ...urls] });
      }
    }

    return { success: true, colorImages };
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
    const { productName, description, shortDescription, quantity, price, category, subcategory, imageUrl, model, isParent, specifications, colorImages } = data;

    const { error } = inventoryUpdateSchema.validate({
      productName, description, shortDescription, quantity, price, category, subcategory, imageUrl, model, isParent, specifications, colorImages,
    });
    if (error) throw new Error(error.details[0].message);

    await connectToDatabase();
    const updateFields = {
      productName, description, shortDescription, price, category,
      subcategory: subcategory || undefined,
      imageUrl,
      model,
      updatedBy: token.mongoId,
    };
    if (data.quantity !== undefined) updateFields.quantity = data.quantity;
    if (isParent !== undefined) updateFields.isParent = isParent;
    if (specifications !== undefined) updateFields.specifications = specifications;
    if (colorImages !== undefined) updateFields.colorImages = colorImages;
    if (data.regions !== undefined) updateFields.regions = data.regions;
    if (data.storages !== undefined) updateFields.storages = data.storages;

    const result = await Inventory.findOneAndUpdate(
      { _id },
      updateFields,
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
    const item = await Inventory.findById(_id);
    if (item && item.isParent) {
      await Inventory.deleteMany({ parentProduct: _id });
    }
    await Inventory.findByIdAndDelete(_id);
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const fetchVariantsByParentAction = async (parentId) => {
  try {
    await connectToDatabase();
    const result = await Inventory.find({ parentProduct: parentId })
      .populate('category', 'name')
      .sort({ price: 1 });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const createVariantAction = async (parentId, data) => {
  try {
    const token = await verifyAdmin();
    const { productName, price, quantity, imageUrl, variationAttributes } = data;

    if (!productName || price == null || quantity == null) {
      throw new Error('productName, price, and quantity are required');
    }

    await connectToDatabase();
    const parent = await Inventory.findById(parentId);
    if (!parent) throw new Error('Parent product not found');

    await Inventory.create({
      productName,
      description: parent.description,
      shortDescription: parent.shortDescription,
      imageUrl: imageUrl || parent.imageUrl,
      price,
      quantity,
      category: parent.category,
      subcategory: parent.subcategory,
      parentProduct: parent._id,
      isParent: false,
      variationAttributes: variationAttributes || {},
      updatedBy: token.mongoId,
    });

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const updateVariantAction = async (variantId, data) => {
  try {
    const token = await verifyAdmin();
    await connectToDatabase();

    const updateFields = { updatedBy: token.mongoId };
    if (data.price !== undefined) updateFields.price = data.price;
    if (data.quantity !== undefined) updateFields.quantity = data.quantity;
    if (data.imageUrl !== undefined) updateFields.imageUrl = data.imageUrl;
    if (data.variationAttributes !== undefined) updateFields.variationAttributes = data.variationAttributes;

    const result = await Inventory.findByIdAndUpdate(variantId, updateFields, { new: true });
    return JSON.parse(JSON.stringify(result));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const bulkUpdateVariantsAction = async (parentId, variants) => {
  try {
    const token = await verifyAdmin();
    if (!variants || !Array.isArray(variants) || variants.length === 0) {
      throw new Error('variants array is required');
    }

    await connectToDatabase();

    for (const v of variants) {
      const updateFields = { updatedBy: token.mongoId };
      if (v.quantity !== undefined) updateFields.quantity = Number(v.quantity);
      if (v.price !== undefined) updateFields.price = Number(v.price);

      await Inventory.findByIdAndUpdate(v.variantId, updateFields);
    }

    return { success: true, updated: variants.length };
  } catch (error) {
    return { error: error.message };
  }
};

export const deleteVariantAction = async (variantId) => {
  try {
    await verifyAdmin();
    await connectToDatabase();
    await Inventory.findByIdAndDelete(variantId);
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const generateVariantsAction = async (parentId, attributes) => {
  try {
    const token = await verifyAdmin();
    if (!attributes || typeof attributes !== 'object' || Object.keys(attributes).length === 0) {
      throw new Error('attributes object is required');
    }

    const attrNames = Object.keys(attributes);
    const attrValues = Object.values(attributes);
    if (!attrValues.every((arr) => Array.isArray(arr) && arr.length > 0)) {
      throw new Error('Each attribute must have a non-empty array of values');
    }

    await connectToDatabase();
    const parent = await Inventory.findById(parentId);
    if (!parent) throw new Error('Parent product not found');

    function cartesian(arrays) {
      return arrays.reduce(
        (acc, curr) => acc.flatMap((a) => curr.map((b) => [...a, b])),
        [[]]
      );
    }

    const combinations = cartesian(attrValues);
    const docs = [];

    for (const combo of combinations) {
      const attrs = {};
      for (let i = 0; i < attrNames.length; i++) {
        attrs[attrNames[i]] = combo[i];
      }
      const attrNamePart = combo.join(' ');
      const variantName = `${parent.productName} ${attrNamePart}`;

      docs.push({
        productName: variantName,
        description: parent.description,
        shortDescription: parent.shortDescription,
        imageUrl: parent.imageUrl,
        price: parent.price,
        quantity: 0,
        category: parent.category,
        subcategory: parent.subcategory,
        parentProduct: parent._id,
        isParent: false,
        variationAttributes: attrs,
        updatedBy: token.mongoId,
      });
    }

    await Inventory.insertMany(docs);
    return { success: true, count: docs.length };
  } catch (error) {
    return { error: error.message };
  }
};
