import Inventory from '../models/inventoryModel.js';
import Offer from '../models/offerModel.js';
import Joi from 'joi';

const colorImageItem = Joi.object({
  color: Joi.string().required(),
  urls: Joi.array().items(Joi.string().required()).min(1).required(),
});

const inventoryCreateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  shortDescription: Joi.string().min(3).max(300).required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
  model: Joi.string().allow('').optional(),
  price: Joi.number().min(0).required(),
  quantity: Joi.number().min(0).required(),
  isParent: Joi.boolean().optional(),
  specifications: Joi.array().items(Joi.object({ name: Joi.string().required(), value: Joi.string().required() })).optional(),
  colorImages: Joi.array().items(colorImageItem).optional(),
});

const inventoryUpdateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(3).max(2000).required(),
  shortDescription: Joi.string().min(3).max(300).required(),
  category: Joi.string().required(),
  subcategory: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
  model: Joi.string().allow('').optional(),
  price: Joi.number().min(0).required(),
  quantity: Joi.number().min(0).optional(),
  isParent: Joi.boolean().optional(),
  specifications: Joi.array().items(Joi.object({ name: Joi.string().required(), value: Joi.string().required() })).optional(),
  colorImages: Joi.array().items(colorImageItem).optional(),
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

    const inventory = await Inventory.find({ parentProduct: null })
      .populate('category', 'name')
      .populate('subcategory', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const products = inventory.map((item) => item.toObject());
    await batchActiveOffers(products);

    // Enrich parent products with min variant price and count
    for (const product of products) {
      if (product.isParent) {
        const variantAgg = await Inventory.aggregate([
          { $match: { parentProduct: product._id } },
          { $group: { _id: null, minPrice: { $min: '$price' }, count: { $sum: 1 } } },
        ]);
        product.variantMinPrice = variantAgg[0]?.minPrice ?? product.price;
        product.variantCount = variantAgg[0]?.count ?? 0;
      }
    }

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

    let parent = item.isParent ? item : null;

    // If item is a child variant, look up the parent
    if (item.parentProduct) {
      parent = await Inventory.findById(item.parentProduct)
        .populate('category', 'name')
        .populate('subcategory', 'name');
    }

    // For standalone or parent products, find variants
    const baseProduct = parent || item;
    const variants = baseProduct.isParent
      ? await Inventory.find({ parentProduct: baseProduct._id })
          .populate('category', 'name')
          .populate('subcategory', 'name')
          .sort({ price: 1 })
      : [];

    const parentObj = baseProduct.toObject();
    const activeOffer = await findActiveOffer(baseProduct);
    if (activeOffer) {
      parentObj.activeOffer = activeOffer;
    }

    const variantObjs = variants.map((v) => v.toObject());
    await batchActiveOffers(variantObjs);

    res.status(200).json({ success: true, data: { parent: parentObj, variants: variantObjs } });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createVariant(req, res) {
  try {
    const parentId = req.params.id;
    const parent = await Inventory.findById(parentId);
    if (!parent || !parent.isParent) {
      return res.status(404).json({ success: false, message: 'Parent product not found' });
    }

    const { productName, description, shortDescription, price, quantity, imageUrl, variationAttributes } = req.body;

    if (!productName || price == null || quantity == null) {
      return res.status(400).json({ success: false, message: 'productName, price, and quantity are required' });
    }

    const variant = await Inventory.create({
      productName,
      description: description || parent.description,
      shortDescription: shortDescription || parent.shortDescription,
      imageUrl: imageUrl || parent.imageUrl,
      price,
      quantity,
      category: parent.category,
      subcategory: parent.subcategory,
      parentProduct: parent._id,
      isParent: false,
      variationAttributes: variationAttributes || {},
      updatedBy: req.user.userId,
    });

    const populated = await variant.populate('category', 'name');
    res.status(201).json({ success: true, message: 'Variant created', data: populated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateVariant(req, res) {
  try {
    const variantId = req.params.variantId;
    const variant = await Inventory.findById(variantId);
    if (!variant || variant.isParent || !variant.parentProduct) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    const { price, quantity, imageUrl, variationAttributes } = req.body;

    if (price !== undefined) variant.price = price;
    if (quantity !== undefined) variant.quantity = quantity;
    if (imageUrl !== undefined) variant.imageUrl = imageUrl;
    if (variationAttributes !== undefined) variant.variationAttributes = variationAttributes;
    variant.updatedBy = req.user.userId;

    await variant.save();
    const populated = await variant.populate('category', 'name');
    res.status(200).json({ success: true, message: 'Variant updated', data: populated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function deleteVariant(req, res) {
  try {
    const variantId = req.params.variantId;
    const variant = await Inventory.findById(variantId);
    if (!variant || variant.isParent || !variant.parentProduct) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    await Inventory.findByIdAndDelete(variantId);
    res.status(200).json({ success: true, message: 'Variant deleted' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function generateVariants(req, res) {
  try {
    const parentId = req.params.id;
    const parent = await Inventory.findById(parentId);
    if (!parent || !parent.isParent) {
      return res.status(404).json({ success: false, message: 'Parent product not found' });
    }

    const { attributes } = req.body;
    if (!attributes || typeof attributes !== 'object' || Object.keys(attributes).length === 0) {
      return res.status(400).json({ success: false, message: 'attributes object is required' });
    }

    const attrNames = Object.keys(attributes);
    const attrValues = Object.values(attributes);

    if (!attrValues.every((arr) => Array.isArray(arr) && arr.length > 0)) {
      return res.status(400).json({ success: false, message: 'Each attribute must have a non-empty array of values' });
    }

    function cartesian(arrays) {
      return arrays.reduce(
        (acc, curr) => acc.flatMap((a) => curr.map((b) => [...a, b])),
        [[]]
      );
    }

    const combinations = cartesian(attrValues);
    const created = [];

    for (const combo of combinations) {
      const attrs = {};
      for (let i = 0; i < attrNames.length; i++) {
        attrs[attrNames[i]] = combo[i];
      }

      const attrNamePart = combo.join(' ');
      const variantName = `${parent.productName} ${attrNamePart}`;

      const variant = await Inventory.create({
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
        updatedBy: req.user.userId,
      });

      created.push(variant);
    }

    const populated = await Inventory.populate(created, { path: 'category', select: 'name' });
    res.status(201).json({ success: true, message: `Generated ${created.length} variants`, data: populated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function getCategorizedInventory(req, res) {
  try {
    const inventory = await Inventory.find({ parentProduct: null })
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
    const inventory = await Inventory.find({ category: categoryId, parentProduct: null })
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
  const { productName, description, shortDescription, category, subcategory, imageUrl, price, quantity, isParent, specifications, model, colorImages } = req.body;
  try {
    const { error } = inventoryCreateSchema.validate({
      productName, description, shortDescription, category, subcategory, imageUrl, price, quantity, isParent, specifications, model, colorImages,
    });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const result = await Inventory.create({
      productName, description, shortDescription, category, subcategory: subcategory || undefined, imageUrl, price, quantity,
      isParent: isParent || false,
      specifications: specifications || [],
      model: model || '',
      colorImages: colorImages || [],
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
  const { productName, description, shortDescription, category, subcategory, imageUrl, price, quantity, isParent, specifications, model, colorImages } = req.body;
  try {
    const { error } = inventoryUpdateSchema.validate({
      productName, description, shortDescription, category, subcategory, imageUrl, price, quantity, isParent, specifications, model, colorImages,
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
    if (subcategory !== undefined) existingItem.subcategory = subcategory || undefined;
    if (imageUrl !== undefined) existingItem.imageUrl = imageUrl;
    existingItem.price = price;
    if (quantity !== undefined) existingItem.quantity = quantity;
    if (isParent !== undefined) existingItem.isParent = isParent;
    if (specifications !== undefined) existingItem.specifications = specifications;
    if (model !== undefined) existingItem.model = model || '';
    if (colorImages !== undefined) existingItem.colorImages = colorImages || [];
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

    if (existingItem.isParent) {
      await Inventory.deleteMany({ parentProduct: _id });
    }
    await Inventory.findByIdAndDelete(_id);
    res.status(200).json({ success: true, message: 'deleted' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

