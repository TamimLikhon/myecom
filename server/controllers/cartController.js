import Cart from '../models/cartModel.js';
import Inventory from '../models/inventoryModel.js';

function resolveVariant(product, selectedColor, selectedStorage) {
  if (!product?.variants?.length) {
    return { imageUrl: product?.imageUrl || '', price: product?.price ?? 0 };
  }
  const match = product.variants.find(
    (v) =>
      (v.color?.toLowerCase() === selectedColor?.toLowerCase() || (!selectedColor && !v.color)) &&
      (v.storage?.toLowerCase() === selectedStorage?.toLowerCase() || (!selectedStorage && !v.storage))
  );
  if (match) {
    return { imageUrl: match.imageUrl || '', price: match.price ?? 0 };
  }
  const first = product.variants[0];
  return { imageUrl: first?.imageUrl || product.imageUrl || '', price: first?.price ?? product.price ?? 0 };
}

export async function addToCart(req, res) {
  const { productId, quantity, selectedColor, selectedStorage, selectedRegion } = req.body;
  const { userId } = req.user;

  try {
    const product = await Inventory.findOne({ _id: productId });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const match = {
      userId,
      productId,
      selectedColor: selectedColor || '',
      selectedStorage: selectedStorage || '',
      selectedRegion: selectedRegion || '',
    };

    let cartItem = await Cart.findOne(match);

    if (cartItem) {
      cartItem.quantity += quantity || 1;
      await cartItem.save();
    } else {
      cartItem = await Cart.create({
        userId,
        productId,
        quantity: quantity || 1,
        selectedColor: selectedColor || '',
        selectedStorage: selectedStorage || '',
        selectedRegion: selectedRegion || '',
      });
    }

    const populatedItem = await Cart.findOne({ _id: cartItem._id }).populate({
      path: 'productId',
      select: 'productName price imageUrl slug variants',
    });

    res.status(200).json({ success: true, message: 'Added to cart', data: populatedItem });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function getCart(req, res) {
  const { userId } = req.user;

  try {
    const cartItems = await Cart.find({ userId }).populate({
      path: 'productId',
      select: 'productName price imageUrl slug variants',
    });

    const enriched = cartItems.map((item) => {
      const product = item.productId?._doc || item.productId;
      const resolved = resolveVariant(product, item.selectedColor, item.selectedStorage);
      return {
        ...item.toObject(),
        productId: { ...(product || {}), imageUrl: resolved.imageUrl, price: resolved.price },
      };
    });

    res.status(200).json({ success: true, data: enriched });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateCartItem(req, res) {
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

export async function removeCartItem(req, res) {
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
