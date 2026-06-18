import Sales from '../models/salesModel.js';
import Cart from '../models/cartModel.js';
import Inventory from '../models/inventoryModel.js';

export async function getTrendingProducts(req, res) {
	try {
		const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

		const [salesAgg, cartAgg] = await Promise.all([
			Sales.aggregate([
				{ $match: { createdAt: { $gte: sevenDaysAgo } } },
				{
					$group: {
						_id: '$productId',
						salesScore: { $sum: { $multiply: ['$quantity', 2] } },
					},
				},
			]),
			Cart.aggregate([
				{ $match: { createdAt: { $gte: sevenDaysAgo } } },
				{
					$group: {
						_id: '$productId',
						cartScore: { $sum: '$quantity' },
					},
				},
			]),
		]);

		const scoreMap = new Map();

		for (const s of salesAgg) {
			scoreMap.set(s._id.toString(), { salesScore: s.salesScore, cartScore: 0 });
		}

		for (const c of cartAgg) {
			const key = c._id.toString();
			if (scoreMap.has(key)) {
				scoreMap.get(key).cartScore = c.cartScore;
			} else {
				scoreMap.set(key, { salesScore: 0, cartScore: c.cartScore });
			}
		}

		if (scoreMap.size === 0) {
			return res.status(200).json({ success: true, data: [] });
		}

		const productIds = [...scoreMap.keys()];

		const products = await Inventory.find({ _id: { $in: productIds } })
			.populate('category', 'name')
			.populate('subcategory', 'name')
			.lean();

		const productById = new Map(products.map((p) => [p._id.toString(), p]));

		const scored = [];
		for (const [productId, scores] of scoreMap) {
			const product = productById.get(productId);
			if (!product) continue;
			const trendingScore = scores.salesScore + scores.cartScore;
			scored.push({ ...product, trendingScore });
		}

		scored.sort((a, b) => b.trendingScore - a.trendingScore);

		for (const product of scored) {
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

		res.status(200).json({ success: true, data: scored });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
