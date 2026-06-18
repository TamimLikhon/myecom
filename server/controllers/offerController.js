import Offer from '../models/offerModel.js';
import Inventory from '../models/inventoryModel.js';
import Joi from 'joi';

const offerCreateSchema = Joi.object({
	offerName: Joi.string().min(2).max(100).required(),
	discountPercentage: Joi.number().min(0).max(100).required(),
	offerstartDate: Joi.date().required(),
	offerendDate: Joi.date().greater(Joi.ref('offerstartDate')).required(),
	categoryId: Joi.string().allow('').optional(),
	subcategoryId: Joi.string().allow('').optional(),
	productId: Joi.string().allow('').optional(),
}).or('categoryId', 'subcategoryId', 'productId');

const offerUpdateSchema = Joi.object({
	offerName: Joi.string().min(2).max(100).required(),
	discountPercentage: Joi.number().min(0).max(100).required(),
	offerstartDate: Joi.date().required(),
	offerendDate: Joi.date().greater(Joi.ref('offerstartDate')).required(),
	categoryId: Joi.string().allow('').optional(),
	subcategoryId: Joi.string().allow('').optional(),
	productId: Joi.string().allow('').optional(),
}).or('categoryId', 'subcategoryId', 'productId');

export async function getAllOffers(req, res) {
	try {
		const offers = await Offer.find()
			.populate('categoryId', 'name')
			.populate('subcategoryId', 'name')
			.populate('productId', 'productName')
			.sort({ createdAt: -1 });
		res.status(200).json({ success: true, data: offers });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function singleOffer(req, res) {
	const _id = req.params.id;
	try {
		const offer = await Offer.findById(_id)
			.populate('categoryId', 'name')
			.populate('subcategoryId', 'name')
			.populate('productId', 'productName');
		if (!offer) {
			return res.status(404).json({ success: false, message: 'Offer not found' });
		}
		res.status(200).json({ success: true, data: offer });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function createOffer(req, res) {
	const { offerName, discountPercentage, offerstartDate, offerendDate, categoryId, subcategoryId, productId } = req.body;
	try {
		const { error } = offerCreateSchema.validate({
			offerName,
			discountPercentage,
			offerstartDate,
			offerendDate,
			categoryId,
			subcategoryId,
			productId,
		});
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const createData = { offerName, discountPercentage, offerstartDate, offerendDate };
		if (categoryId) createData.categoryId = categoryId;
		if (subcategoryId) createData.subcategoryId = subcategoryId;
		if (productId) createData.productId = productId;

		const result = await Offer.create(createData);
		res.status(201).json({ success: true, message: 'created', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function updateOffer(req, res) {
	const { offerName, discountPercentage, offerstartDate, offerendDate, categoryId, subcategoryId, productId } = req.body;
	try {
		const { error } = offerUpdateSchema.validate({
			offerName,
			discountPercentage,
			offerstartDate,
			offerendDate,
			categoryId,
			subcategoryId,
			productId,
		});
		if (error) {
			return res.status(400).json({ success: false, message: error.details[0].message });
		}

		const _id = req.params.id;
		const existing = await Offer.findById(_id);
		if (!existing) {
			return res.status(404).json({ success: false, message: 'Offer not found' });
		}

		existing.offerName = offerName;
		existing.discountPercentage = discountPercentage;
		existing.offerstartDate = offerstartDate;
		existing.offerendDate = offerendDate;
		existing.categoryId = categoryId || undefined;
		existing.subcategoryId = subcategoryId || undefined;
		existing.productId = productId || undefined;

		const result = await existing.save();
		res.status(200).json({ success: true, message: 'updated', data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function deleteOffer(req, res) {
	const _id = req.params.id;
	try {
		const existing = await Offer.findById(_id);
		if (!existing) {
			return res.status(404).json({ success: false, message: 'Offer not found' });
		}

		await Offer.findByIdAndDelete(_id);
		res.status(200).json({ success: true, message: 'deleted' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

function applyVariantFallback(product) {
	if (product.variantstatus && product.variants?.length > 0) {
		const prices = product.variants.map((v) => v.price || 0).filter((p) => p > 0);
		const qtys = product.variants.map((v) => v.quantity || 0);
		product.isParent = true;
		product.variantCount = product.variants.length;
		product.variantMinPrice = prices.length > 0 ? Math.min(...prices) : 0;
		product.variantMaxPrice = prices.length > 0 ? Math.max(...prices) : 0;
		product.variantTotalQty = qtys.reduce((a, b) => a + b, 0);
		if (!product.imageUrl) {
			product.imageUrl = product.variants[0]?.imageUrl || '';
		}
	}
}

export async function getActiveOffers(req, res) {
	try {
		const now = new Date();
		const offers = await Offer.find({
			offerstartDate: { $lte: now },
			offerendDate: { $gte: now },
		})
			.populate('categoryId', 'name')
			.populate('subcategoryId', 'name categoryId')
			.populate('productId', 'productName slug price imageUrl variantstatus variants')
			.sort({ discountPercentage: -1 })
			.lean();

		const result = [];

		for (const offer of offers) {
			let products = [];

			if (offer.productId) {
				const p = offer.productId;
				applyVariantFallback(p);
				p._id = p._id?.toString();
				products = [p];
			} else if (offer.subcategoryId) {
				const items = await Inventory.find({ subcategory: offer.subcategoryId._id })
					.limit(4)
					.sort({ createdAt: -1 })
					.lean();
				products = items.map((p) => {
					applyVariantFallback(p);
					p._id = p._id.toString();
					return p;
				});
			} else if (offer.categoryId) {
				const items = await Inventory.find({ category: offer.categoryId._id })
					.limit(4)
					.sort({ createdAt: -1 })
					.lean();
				products = items.map((p) => {
					applyVariantFallback(p);
					p._id = p._id.toString();
					return p;
				});
			}

			const targetType = offer.productId
				? 'product'
				: offer.subcategoryId
					? 'subcategory'
					: 'category';
			const targetName =
				offer.productId?.productName ||
				offer.subcategoryId?.name ||
				offer.categoryId?.name ||
				'';

			result.push({
				_id: offer._id.toString(),
				offerName: offer.offerName,
				discountPercentage: offer.discountPercentage,
				offerstartDate: offer.offerstartDate,
				offerendDate: offer.offerendDate,
				targetType,
				targetName,
				products,
			});
		}

		res.status(200).json({ success: true, data: result });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getProductsByCategoryForOffer(req, res) {
	const { categoryId } = req.params;
	try {
		const products = await Inventory.find({ category: categoryId })
			.populate('category', 'name')
			.sort({ createdAt: -1 });
		res.status(200).json({ success: true, data: products });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getProductsBySubcategoryForOffer(req, res) {
	const { subcategoryId } = req.params;
	try {
		const products = await Inventory.find({ subcategory: subcategoryId })
			.populate('category', 'name')
			.populate('subcategory', 'name')
			.sort({ createdAt: -1 });
		res.status(200).json({ success: true, data: products });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
