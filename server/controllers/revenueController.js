import Sales from '../models/salesModel.js';
import Inventory from '../models/inventoryModel.js';

function rangeStart(hours) {
	const now = new Date();
	return new Date(now.getTime() - hours * 60 * 60 * 1000);
}

async function getRevenueAggregate(startDate) {
	const [result] = await Sales.aggregate([
		{ $match: { createdAt: { $gte: startDate } } },
		{
			$group: {
				_id: null,
				totalRevenue: { $sum: { $multiply: ['$price', '$quantity'] } },
			},
		},
	]);
	return result?.totalRevenue ?? 0;
}

export async function getTotalSalesLast24h(req, res) {
	try {
		const count = await Sales.countDocuments({ createdAt: { $gte: rangeStart(24) } });
		res.status(200).json({ success: true, data: count });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getTotalSalesLast7d(req, res) {
	try {
		const count = await Sales.countDocuments({ createdAt: { $gte: rangeStart(168) } });
		res.status(200).json({ success: true, data: count });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getTotalSalesLast30d(req, res) {
	try {
		const count = await Sales.countDocuments({ createdAt: { $gte: rangeStart(720) } });
		res.status(200).json({ success: true, data: count });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getTotalInventory(req, res) {
	try {
		const count = await Inventory.countDocuments();
		res.status(200).json({ success: true, data: count });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getTotalRevenueLast24h(req, res) {
	try {
		const revenue = await getRevenueAggregate(rangeStart(24));
		res.status(200).json({ success: true, data: revenue });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getTotalRevenueLast7d(req, res) {
	try {
		const revenue = await getRevenueAggregate(rangeStart(168));
		res.status(200).json({ success: true, data: revenue });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getTotalRevenueLast30d(req, res) {
	try {
		const revenue = await getRevenueAggregate(rangeStart(720));
		res.status(200).json({ success: true, data: revenue });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export async function getAllStats(req, res) {
	try {
		const last24h = rangeStart(24);
		const last7d = rangeStart(168);
		const last30d = rangeStart(720);

		const [sales24h, sales7d, sales30d, totalInventory, revenue24h, revenue7d, revenue30d] =
			await Promise.all([
				Sales.countDocuments({ createdAt: { $gte: last24h } }),
				Sales.countDocuments({ createdAt: { $gte: last7d } }),
				Sales.countDocuments({ createdAt: { $gte: last30d } }),
				Inventory.countDocuments(),
				getRevenueAggregate(last24h),
				getRevenueAggregate(last7d),
				getRevenueAggregate(last30d),
			]);

		res.status(200).json({
			success: true,
			data: {
				sales24h,
				sales7d,
				sales30d,
				totalInventory,
				revenue24h,
				revenue7d,
				revenue30d,
			},
		});
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}
