import Inventory from '../models/inventoryModel.js';
import Offer from '../models/offerModel.js';
import Joi from 'joi';

const inventoryCreateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  shortDescription: Joi.string().min(3).max(300).required(),
  category: Joi.string().required(),
  imageUrl: Joi.string().allow('').optional(),
  price: Joi.number().min(0).required(),
  quantity: Joi.number().min(0).required(),
});

const inventoryUpdateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  shortDescription: Joi.string().min(3).max(300).required(),
  category: Joi.string().required(),
  imageUrl: Joi.string().allow('').optional(),
  price: Joi.number().min(0).required(),
  quantity: Joi.number().min(0).required(),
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
		// silently ignore offer lookup failures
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

    const products = inventory.map((item) => item.toObject());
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
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const activeOffer = await findActiveOffer(item);
    const responseData = item.toObject();
    if (activeOffer) {
      responseData.activeOffer = activeOffer;
    }

    res.status(200).json({ success: true, data: responseData });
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

    const products = inventory.map((item) => item.toObject());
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

    const products = inventory.map((item) => item.toObject());
    await batchActiveOffers(products);
    res.status(200).json({ success: true, products });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createInventory(req, res) {
  const { productName, description, shortDescription, category, imageUrl, price, quantity } = req.body;
  try {
    const { error } = inventoryCreateSchema.validate({
      productName, description, shortDescription, category, imageUrl, price, quantity,
    });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const result = await Inventory.create({
      productName, description, shortDescription, category, imageUrl, price, quantity,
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
  const { productName, description, shortDescription, category, imageUrl, price, quantity } = req.body;
  try {
    const { error } = inventoryUpdateSchema.validate({
      productName, description, shortDescription, category, imageUrl, price, quantity,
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
    existingItem.shortDescription = shortDescription;
    existingItem.category = category;
    if (imageUrl) existingItem.imageUrl = imageUrl;
    existingItem.price = price;
    existingItem.quantity = quantity;
    existingItem.updatedBy = req.user.userId;

    const result = await existingItem.save();
    const populated = await result.populate('category', 'name');
    res.status(200).json({ success: true, message: 'updated', data: populated });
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

