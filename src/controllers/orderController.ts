import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order'; // Đã bỏ đuôi .ts
import Product from '../models/Product'; // Đã bỏ đuôi .ts
import Cart from '../models/Cart'; // Đã bỏ đuôi .ts
import Coupon from '../models/Coupon'; // Đã bỏ đuôi .ts

// @desc    Tạo đơn hàng mới
export const createOrder = async (req: any, res: Response) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      discountPrice,
      totalPrice,
      note,
      message,
      deliveryTime,
      couponCode,
    } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: 'Bạn cần đăng nhập để đặt hàng' });
    }

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'Không có sản phẩm nào trong đơn hàng' });
    }

    const code = 'ORD' + Math.floor(100000 + Math.random() * 900000);

    const itemsWithSnapshots = await Promise.all(
      orderItems.map(async (item: any) => {
        const product = await Product.findById(item.productId);
        if (!product) throw new Error(`Sản phẩm không tồn tại: ${item.productId}`);
        if (product.stock < item.quantity) throw new Error(`Sản phẩm ${product.name} không đủ hàng`);

        return {
          productId: item.productId,
          productName: product.name,
          price: product.price,
          quantity: item.quantity,
          total: product.price * item.quantity,
        };
      })
    );

    const order = new Order({
      code,
      userId: req.user._id,
      items: itemsWithSnapshots,
      address: shippingAddress,
      paymentMethod,
      totalPrice: itemsPrice,
      shippingFee: shippingPrice,
      discountAmount: discountPrice,
      finalPrice: totalPrice,
      note,
      message,
      deliveryTime: deliveryTime ? new Date(deliveryTime) : null,
    });

    const createdOrder = await order.save();

    if (couponCode) {
      await Coupon.findOneAndUpdate({ code: couponCode.toUpperCase() }, { $inc: { used: 1 } });
    }

    await Cart.findOneAndUpdate({ userId: req.user._id }, { items: [] });
    await Promise.all(
      orderItems.map((item: any) =>
        Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.quantity, sold: item.quantity },
        })
      )
    );

    res.status(201).json(createdOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy đơn hàng cá nhân
export const getMyOrders = async (req: any, res: Response) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy chi tiết 1 đơn hàng
export const getOrderById = async (req: any, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Mã đơn hàng không hợp lệ' });
    }

    const order = await Order.findById(id).populate('userId', 'name email');

    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

    const isOwner = order.userId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Không có quyền xem đơn hàng này' });
    }
    res.json(order);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cập nhật trạng thái (Admin)
export const updateOrderStatus = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID không hợp lệ' });
    }

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Hủy đơn hàng (ĐẢM BẢO CÓ ĐOẠN NÀY)
export const cancelOrder = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID không hợp lệ' });
    }

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

    if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Không có quyền hủy' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'Chỉ có thể hủy đơn hàng đang chờ xử lý' });
    }

    order.status = 'cancelled';
    await order.save();
    res.json({ message: 'Đã hủy đơn hàng', order });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy tất cả đơn hàng (Admin)
export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const count = await Order.countDocuments();
    const orders = await Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    res.json({ orders, page, pages: Math.ceil(count / limit), total: count });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Thống kê (Admin)
export const getOrderStats = async (req: Request, res: Response) => {
  try {
    const totalOrders = await Order.countDocuments();
    const stats = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    res.json({ totalOrders, stats });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};