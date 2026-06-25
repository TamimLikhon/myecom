import Sales from '../models/salesModel.js';
import Inventory from '../models/inventoryModel.js';

export const getTrendingProducts = async (req, res) => {
  try {
    // Top 8 most sold products
    const trendingSales = await Sales.aggregate([
      {
        $group: {
          _id: '$productId',
          totalSold: { $sum: '$quantity' }
        }
      },
      {
        $sort: { totalSold: -1 }
      },
      {
        $limit: 8
      }
    ]);

    const productIds = trendingSales.map(sale => sale._id);
    let products = await Inventory.find({ _id: { $in: productIds } })
      .populate('category')
      .populate('subcategory');

    if (products.length > 0) {
      // Sort to match the aggregated order
      products = products.sort((a, b) => {
        return productIds.findIndex(id => id.toString() === a._id.toString()) - productIds.findIndex(id => id.toString() === b._id.toString());
      });
    } else {
      // Fallback: 8 most recently added products
      products = await Inventory.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('category')
        .populate('subcategory');
    }

    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};