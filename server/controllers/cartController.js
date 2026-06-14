import Cart from '../models/cartModel';
import Product from '../models/productsModel';

async function addToCart(req, res) {
	const { productId, quantity } = req.body;
	const { userId } = req.user;

	try {
		const product = await Product.findOne({ _id: productId });
		if (!product) {
			return res.status(404).json({ success: false, message: 'Product not found' });
		}

		let cartItem = await Cart.findOne({ userId, productId });

		if (cartItem) {
			cartItem.quantity += quantity || 1;
			await cartItem.save();
		} else {
			cartItem = await Cart.create({ userId, productId, quantity: quantity || 1 });
		}

		const populatedItem = await Cart.findOne({ _id: cartItem._id }).populate({
			path: 'productId',
			select: 'title price imageUrl',
		});

		res.status(200).json({ success: true, message: 'Added to cart', data: populatedItem });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function getCart(req, res) {
	const { userId } = req.user;

	try {
		const cartItems = await Cart.find({ userId }).populate({
			path: 'productId',
			select: 'title price imageUrl',
		});

		res.status(200).json({ success: true, data: cartItems });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function updateCartItem(req, res) {
	const { id } = req.params;
	const { quantity } = req.body;
	const { userId } = req.user;

	try {
		const cartItem = await Cart.findOne({ _id: id, userId });
		if (!cartItem) {
			return res.status(404).json({ success: false, message: 'Cart item not found' });
		}

		cartItem.quantity = quantity;
		await cartItem.save();

		res.status(200).json({ success: true, message: 'Quantity updated', data: cartItem });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

async function removeCartItem(req, res) {
	const { id } = req.params;
	const { userId } = req.user;

	try {
		const cartItem = await Cart.findOneAndDelete({ _id: id, userId });
		if (!cartItem) {
			return res.status(404).json({ success: false, message: 'Cart item not found' });
		}

		res.status(200).json({ success: true, message: 'Removed from cart' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ success: false, message: 'Server error' });
	}
}

export default { addToCart, getCart, updateCartItem, removeCartItem };
