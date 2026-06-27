import Inventory from '../models/inventoryModel.js';

export async function getAllProducts(req, res) { 
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { category, subcategory } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;

    const products = await Inventory.find(filter)
      .populate('category', 'name')
      .populate('subcategory', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({ success: true, products });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function singleProductBySlug(req, res) {
  try {
    const slug = req.params.slug;
    let product = await Inventory.findOne({ slug }).populate('category', 'name');

    if (!product) {
      const isObjectId = /^[0-9a-f]{24}$/.test(slug);
      if (isObjectId) {
        product = await Inventory.findById(slug).populate('category', 'name');
      }
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
