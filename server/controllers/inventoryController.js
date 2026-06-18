import Inventory from '../models/inventoryModel.js';
import Offer from '../models/offerModel.js';
import Joi from 'joi';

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

async function findActiveOffer(product) {
  const now = new Date();
  try {
    const conditions = [{ productId: product._id }];
    if (product.category?._id) conditions.push({ categoryId: product.category._id });
    if (product.subcategory?._id) conditions.push({ subcategoryId: product.subcategory._id });

    const offers = await Offer.find({
      $or: conditions,
      offerstartDate: { $lte: now },
      offerendDate: { $gte: now },
    })
      .populate('categoryId', 'name')
      .populate('subcategoryId', 'name')
      .sort({ discountPercentage: -1 });

    return offers[0] || null;
  } catch {
    return null;
  }
}

async function batchActiveOffers(products) {
  const now = new Date();
  try {
    const allOffers = await Offer.find({
      offerstartDate: { $lte: now },
      offerendDate: { $gte: now },
    }).sort({ discountPercentage: -1 }).lean();

    if (!allOffers.length) return;

    const offerByProduct = new Map();
    const offerByCategory = new Map();
    const offerBySubcategory = new Map();

    for (const offer of allOffers) {
      if (offer.productId && !offerByProduct.has(offer.productId.toString())) {
        offerByProduct.set(offer.productId.toString(), offer);
      }
      if (offer.categoryId && !offerByCategory.has(offer.categoryId.toString())) {
        offerByCategory.set(offer.categoryId.toString(), offer);
      }
      if (offer.subcategoryId && !offerBySubcategory.has(offer.subcategoryId.toString())) {
        offerBySubcategory.set(offer.subcategoryId.toString(), offer);
      }
    }

    for (const product of products) {
      const pid = product._id.toString();
      const cid = product.category?._id?.toString() || product.category?.toString();
      const sid = product.subcategory?._id?.toString() || product.subcategory?.toString();

      const offer =
        offerByProduct.get(pid) ||
        offerBySubcategory.get(sid) ||
        offerByCategory.get(cid);

      if (offer) {
        product.activeOffer = offer;
      }
    }
  } catch {
    // silently ignore
  }
}

export async function getAllInventory(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const inventory = await Inventory.find()
      .populate('category', 'name')
      .populate('subcategory', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const products = inventory.map((item) => {
      const obj = item.toObject();
      if (obj.variantstatus && obj.variants?.length > 0) {
        const prices = obj.variants.map((v) => v.price || 0).filter((p) => p > 0);
        const qtys = obj.variants.map((v) => v.quantity || 0);
        obj.isParent = true;
        obj.variantCount = obj.variants.length;
        obj.variantMinPrice = prices.length > 0 ? Math.min(...prices) : 0;
        obj.variantMaxPrice = prices.length > 0 ? Math.max(...prices) : 0;
        obj.variantTotalQty = qtys.reduce((a, b) => a + b, 0);
        if (!obj.imageUrl) {
          obj.imageUrl = obj.variants[0]?.imageUrl || '';
        }
      }
      return obj;
    });
    await batchActiveOffers(products);

    res.status(200).json({ success: true, products });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function singleInventoryBySlug(req, res) {
  try {
    const slug = req.params.slug;
    let item = await Inventory.findOne({ slug })
      .populate('category', 'name')
      .populate('subcategory', 'name');

    if (!item) {
      const isObjectId = /^[0-9a-f]{24}$/.test(slug);
      if (isObjectId) {
        item = await Inventory.findById(slug)
          .populate('category', 'name')
          .populate('subcategory', 'name');
      }
    }

    if (!item) {
      const all = await Inventory.find({})
        .populate('category', 'name')
        .populate('subcategory', 'name');
      const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      item = all.find((i) => slugify(i.productName) === slug) || null;
    }

    if (!item) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const product = item.toObject();
    const activeOffer = await findActiveOffer(item);
    if (activeOffer) {
      product.activeOffer = activeOffer;
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function getCategorizedInventory(req, res) {
  try {
    const inventory = await Inventory.find()
      .populate('category', 'name')
      .populate('subcategory', 'name')
      .sort({ createdAt: -1 });

    const products = inventory.map((item) => {
      const obj = item.toObject();
      if (obj.variantstatus && obj.variants?.length > 0) {
        const prices = obj.variants.map((v) => v.price || 0).filter((p) => p > 0);
        const qtys = obj.variants.map((v) => v.quantity || 0);
        obj.isParent = true;
        obj.variantCount = obj.variants.length;
        obj.variantMinPrice = prices.length > 0 ? Math.min(...prices) : 0;
        obj.variantMaxPrice = prices.length > 0 ? Math.max(...prices) : 0;
        obj.variantTotalQty = qtys.reduce((a, b) => a + b, 0);
        if (!obj.imageUrl) {
          obj.imageUrl = obj.variants[0]?.imageUrl || '';
        }
      }
      return obj;
    });
    await batchActiveOffers(products);

    res.status(200).json({ success: true, products });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function getInventoryByCategory(req, res) {
  try {
    const categoryId = req.params.categoryId;
    const inventory = await Inventory.find({ category: categoryId })
      .populate('category', 'name')
      .populate('subcategory', 'name')
      .sort({ createdAt: -1 });

    const products = inventory.map((item) => {
      const obj = item.toObject();
      if (obj.variantstatus && obj.variants?.length > 0) {
        const prices = obj.variants.map((v) => v.price || 0).filter((p) => p > 0);
        const qtys = obj.variants.map((v) => v.quantity || 0);
        obj.isParent = true;
        obj.variantCount = obj.variants.length;
        obj.variantMinPrice = prices.length > 0 ? Math.min(...prices) : 0;
        obj.variantMaxPrice = prices.length > 0 ? Math.max(...prices) : 0;
        obj.variantTotalQty = qtys.reduce((a, b) => a + b, 0);
        if (!obj.imageUrl) {
          obj.imageUrl = obj.variants[0]?.imageUrl || '';
        }
      }
      return obj;
    });
    await batchActiveOffers(products);

    res.status(200).json({ success: true, products });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createInventory(req, res) {
  const { productName, description, category, subcategory, imageUrl, price, quantity, variantstatus, specifications, variants } = req.body;
  try {
    const { error } = inventoryCreateSchema.validate({
      productName, description, category, subcategory, imageUrl, price, quantity, variantstatus, specifications, variants,
    });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const result = await Inventory.create({
      productName, description, category, subcategory: subcategory || undefined,
      imageUrl, price: price || 0, quantity: quantity || 0,
      variantstatus: !!variantstatus,
      specifications: specifications || [],
      variants: variants || [],
      updatedBy: req.user.userId,
    });

    const populated = await result.populate('category', 'name');
    res.status(201).json({ success: true, message: 'created', data: populated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateInventory(req, res) {
  const { productName, description, category, subcategory, imageUrl, price, quantity, variantstatus, specifications, variants } = req.body;
  try {
    const { error } = inventoryUpdateSchema.validate({
      productName, description, category, subcategory, imageUrl, price, quantity, variantstatus, specifications, variants,
    });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const _id = req.params.id;
    const existingItem = await Inventory.findById(_id);
    if (!existingItem) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    existingItem.productName = productName;
    existingItem.description = description;
    existingItem.category = category;
    if (subcategory !== undefined) existingItem.subcategory = subcategory || undefined;
    if (imageUrl !== undefined) existingItem.imageUrl = imageUrl;
    existingItem.price = price || 0;
    if (quantity !== undefined) existingItem.quantity = quantity;
    existingItem.variantstatus = !!variantstatus;
    if (specifications !== undefined) existingItem.specifications = specifications;
    if (variants !== undefined) existingItem.variants = variants;
    existingItem.updatedBy = req.user.userId;

    const result = await existingItem.save();
    const populated = await result.populate('category', 'name');
    res.status(200).json({ success: true, message: 'updated', data: populated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function searchInventory(req, res) {
	try {
		const query = req.query.q || '';
		const result = await Inventory.find({
			productName: { $regex: query, $options: 'i' },
		})
			.select('productName imageUrl price quantity')
			.limit(10);
		res.status(200).json({ success: true, data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function deleteInventory(req, res) {
  const _id = req.params.id;
  try {
    const existingItem = await Inventory.findById(_id);
    if (!existingItem) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Inventory.findByIdAndDelete(_id);
    res.status(200).json({ success: true, message: 'deleted' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
