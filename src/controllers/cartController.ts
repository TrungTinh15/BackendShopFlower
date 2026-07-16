import { Response } from 'express';
import Cart from '../models/Cart';
import Product from '../models/Product';

// Helper để lấy giỏ hàng đầy đủ thông tin sản phẩm
const getPopulatedCart = async (userId: string) => {
  return await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    select: 'name images price image description'
  });
};

// [GET] /api/cart
export const getCart = async (req: any, res: Response) => {
  try {
    let cart = await getPopulatedCart(req.user._id);
    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, items: [] });
    }
    // Lọc bỏ sản phẩm không còn tồn tại
    cart.items = cart.items.filter(item => item.productId !== null);
    res.json(cart);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// [POST] /api/cart
export const addToCart = async (req: any, res: Response) => {
  const { productId, quantity } = req.body;
  const numQuantity = Number(quantity) || 1;
  try {
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) cart = new Cart({ userId: req.user._id, items: [] });

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += numQuantity;
    } else {
      cart.items.push({ productId, quantity: numQuantity, price: product.price });
    }
    await cart.save();
    res.json(await getPopulatedCart(req.user._id));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// [PUT] /api/cart/:productId
export const updateCartItem = async (req: any, res: Response) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  try {
    let cart = await Cart.findOne({ userId: req.user._id });
    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      if (quantity <= 0) cart.items.splice(itemIndex, 1);
      else cart.items[itemIndex].quantity = quantity;
      await cart.save();
      res.json(await getPopulatedCart(req.user._id));
    } else {
      res.status(404).json({ message: 'Sản phẩm không có trong giỏ' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// [DELETE] /api/cart/:productId
export const removeFromCart = async (req: any, res: Response) => {
  const { productId } = req.params;
  try {
    let cart = await Cart.findOne({ userId: req.user._id });
    if (cart) {
      cart.items = cart.items.filter(item => item.productId.toString() !== productId);
      await cart.save();
    }
    res.json(await getPopulatedCart(req.user._id));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};