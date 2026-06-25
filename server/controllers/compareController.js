import Compare from '../models/compareModel.js';
import Inventory from '../models/inventoryModel.js';

export async function addToCompare(req, res) {
	const { productId } = req.body;
	const { userId } = req.user;

	try {
		const product = await Inventory.findOne({ _id: productId });
		if (!product) {
			return res.status(404).json({ success: false, message: 'Product not found' });
		}

		let compareDoc = await Compare.findOne({ userId });

		if (!compareDoc) {
			compareDoc = await Compare.create({ userId, productIds: [] });
		}

		if (compareDoc.productIds.length >= 4) {
			return res
				.status(400)
				.json({ success: false, message: 'Compare list is full (max 4)' });
		}

		const alreadyInCompare = compareDoc.productIds.some(
			(id) => id.toString() === productId
		);

		if (alreadyInCompare) {
			return res
				.status(400)
				.json({ success: false, message: 'Already in compare' });
		}

		compareDoc.productIds.push(productId);
		await compareDoc.save();

		const populated = await Compare.findOne({ _id: compareDoc._id }).populate({
			path: 'productIds',
			select: 'name basePrice salePrice imageUrl description category slug',
		});

		res.status(200).json({
			success: true,
			message: 'Added to compare',
			data: populated,
		});
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getCompare(req, res) {
	const { userId } = req.user;

	try {
		const compareDoc = await Compare.findOne({ userId }).populate({
			path: 'productIds',
			select: 'name basePrice salePrice imageUrl description category slug',
		});

		res.status(200).json({
			success: true,
			data: compareDoc || { productIds: [] },
		});
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function removeFromCompare(req, res) {
	const { productId } = req.params;
	const { userId } = req.user;

	try {
		const compareDoc = await Compare.findOne({ userId });
		if (!compareDoc) {
			return res
				.status(404)
				.json({ success: false, message: 'Compare list not found' });
		}

		compareDoc.productIds = compareDoc.productIds.filter(
			(id) => id.toString() !== productId
		);
		await compareDoc.save();

		const populated = await Compare.findOne({ _id: compareDoc._id }).populate({
			path: 'productIds',
			select: 'name basePrice salePrice imageUrl description category slug',
		});

		res.status(200).json({
			success: true,
			message: 'Removed from compare',
			data: populated,
		});
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
